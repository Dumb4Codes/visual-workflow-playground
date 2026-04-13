// store.js — Visual Workflow Playground
import { create } from "zustand";
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
} from "reactflow";

// ── Helpers ────────────────────────────────────────────────────────────────

const STORAGE_KEY = "workflow_playground_pipelines";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(pipelines) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pipelines));
  } catch {
    console.warn("localStorage save failed");
  }
}

// Simple topological sort on the frontend
// (mirrors the backend logic so we can simulate locally too)
function topoSort(nodes, edges) {
  const inDegree = {};
  const adj = {};

  nodes.forEach((n) => {
    inDegree[n.id] = 0;
    adj[n.id] = [];
  });
  edges.forEach((e) => {
    if (adj[e.source]) adj[e.source].push(e.target);
    if (e.target in inDegree) inDegree[e.target]++;
  });

  const queue = Object.keys(inDegree).filter((id) => inDegree[id] === 0);
  const order = [];

  while (queue.length) {
    const node = queue.shift();
    order.push(node);
    (adj[node] || []).forEach((nb) => {
      inDegree[nb]--;
      if (inDegree[nb] === 0) queue.push(nb);
    });
  }
  return order.length === nodes.length ? order : null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── Store ──────────────────────────────────────────────────────────────────

export const useStore = create((set, get) => ({
  // ── Canvas ──────────────────────────────────────────────────────────────
  nodes: [],
  edges: [],
  nodeIDs: {},

  getNodeID: (type) => {
    const newIDs = { ...get().nodeIDs };
    newIDs[type] = (newIDs[type] ?? 0) + 1;
    set({ nodeIDs: newIDs });
    return `${type}-${newIDs[type]}`;
  },

  addNode: (node) => set({ nodes: [...get().nodes, node] }),

  onNodesChange: (changes) =>
    set({ nodes: applyNodeChanges(changes, get().nodes) }),

  onEdgesChange: (changes) =>
    set({ edges: applyEdgeChanges(changes, get().edges) }),

  onConnect: (connection) =>
    set({
      edges: addEdge(
        {
          ...connection,
          type: "smoothstep",
          animated: true,
          markerEnd: {
            type: MarkerType.Arrow,
            height: "20px",
            width: "20px",
          },
        },
        get().edges
      ),
    }),

  updateNodeField: (nodeId, fieldName, fieldValue) =>
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, [fieldName]: fieldValue } }
          : node
      ),
    }),

  clearCanvas: () =>
    set({
      nodes: [],
      edges: [],
      nodeIDs: {},
      currentPipelineName: "Untitled Pipeline",
      executionState: {},
      isRunning: false,
      executionLog: [],
      showExecutionLog: false,
    }),

  // ── Pipeline Name ────────────────────────────────────────────────────────
  currentPipelineName: "Untitled Pipeline",
  setPipelineName: (name) => set({ currentPipelineName: name }),

  // ── Execution State ──────────────────────────────────────────────────────
  // Per-node status: 'idle' | 'running' | 'success' | 'error'
  executionState: {},
  isRunning: false,
  executionLog: [],
  showExecutionLog: false,

  setNodeStatus: (nodeId, status) =>
    set((state) => ({
      executionState: { ...state.executionState, [nodeId]: status },
    })),

  resetExecution: () =>
    set({ executionState: {}, isRunning: false, executionLog: [], showExecutionLog: false }),

  // ── Run Pipeline ─────────────────────────────────────────────────────────
  runPipeline: async () => {
    const { nodes, edges, setNodeStatus, addToast } = get();

    if (nodes.length === 0) {
      addToast("Add some nodes to the canvas first.", "warning");
      return;
    }

    // Reset execution state and start fresh
    set({ isRunning: true, executionState: {}, executionLog: [], showExecutionLog: true });

    try {
      // 1. Validate with backend
      const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";
      const res = await fetch(`${API_URL}/pipelines/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodes, edges }),
      });

      if (!res.ok) throw new Error("Backend unreachable");
      const data = await res.json();

      if (!data.success) {
        addToast(data.error || "Invalid pipeline.", "error");
        set({ isRunning: false });
        return;
      }

      const order = data.execution_order;

      // 2. Animate nodes one-by-one
      set({ executionLog: [] });
      for (const nodeId of order) {
        const node = nodes.find((n) => n.id === nodeId);
        const label = node?.type || nodeId;

        setNodeStatus(nodeId, "running");
        set((s) => ({
          executionLog: [
            ...s.executionLog,
            { nodeId, label, status: "running", time: new Date().toLocaleTimeString() },
          ],
        }));

        // Simulate work: 600–1100ms per node
        await sleep(600 + Math.random() * 500);

        setNodeStatus(nodeId, "success");
        set((s) => ({
          executionLog: s.executionLog.map((l) =>
            l.nodeId === nodeId ? { ...l, status: "success" } : l
          ),
        }));

        await sleep(150);
      }

      addToast(`Pipeline executed successfully! (${order.length} nodes)`, "success");
    } catch (err) {
      addToast("Could not reach backend. Is it running on :8000?", "error");
      // Reset all to idle on failure
      set({ executionState: {} });
    } finally {
      set({ isRunning: false });
    }
  },

  // ── Saved Pipelines ──────────────────────────────────────────────────────
  savedPipelines: loadFromStorage(),

  savePipeline: () => {
    const { nodes, edges, currentPipelineName, savedPipelines, addToast } = get();

    if (nodes.length === 0) {
      addToast("Nothing to save — add nodes first.", "warning");
      return;
    }

    const id = Date.now().toString();
    const existing = savedPipelines.findIndex(
      (p) => p.name === currentPipelineName
    );

    let updated;
    if (existing !== -1) {
      // Overwrite same name
      updated = savedPipelines.map((p, i) =>
        i === existing
          ? { ...p, nodes, edges, savedAt: new Date().toISOString() }
          : p
      );
      addToast(`"${currentPipelineName}" updated.`, "success");
    } else {
      const newPipeline = {
        id,
        name: currentPipelineName,
        nodes,
        edges,
        savedAt: new Date().toISOString(),
      };
      updated = [newPipeline, ...savedPipelines];
      addToast(`"${currentPipelineName}" saved!`, "success");
    }

    saveToStorage(updated);
    set({ savedPipelines: updated });
  },

  loadPipeline: (pipeline) => {
    set({
      nodes: pipeline.nodes,
      edges: pipeline.edges,
      currentPipelineName: pipeline.name,
      nodeIDs: {},
      executionState: {},
      isRunning: false,
    });
    get().addToast(`Loaded "${pipeline.name}"`, "info");
  },

  deletePipeline: (id) => {
    const updated = get().savedPipelines.filter((p) => p.id !== id);
    saveToStorage(updated);
    set({ savedPipelines: updated });
    get().addToast("Pipeline deleted.", "info");
  },

  renamePipeline: (id, newName) => {
    const updated = get().savedPipelines.map((p) =>
      p.id === id ? { ...p, name: newName } : p
    );
    saveToStorage(updated);
    set({ savedPipelines: updated });
  },

  // ── Toast System ─────────────────────────────────────────────────────────
  toasts: [],

  addToast: (message, type = "info") => {
    const id = Date.now();
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));
    // Auto-remove after 3.5s
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, 3500);
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
