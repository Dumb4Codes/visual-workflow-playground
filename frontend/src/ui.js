// ui.js — React Flow canvas
import { useState, useRef, useCallback } from "react";
import ReactFlow, {
  Controls,
  Background,
  MiniMap,
  BackgroundVariant,
} from "reactflow";
import { useStore }       from "./store";
import { shallow }        from "zustand/shallow";
import { ExecutionLog }   from "./executionLog";

// Node imports
import { InputNode }      from "./nodes/inputNode";
import { LLMNode }        from "./nodes/llmNode";
import { OutputNode }     from "./nodes/outputNode";
import { TextNode }       from "./nodes/textNode";
import { MathNode }       from "./nodes/mathNode";
import { ConditionalNode }from "./nodes/conditionalNode";
import { TransformNode }  from "./nodes/transformNode";
import { FilterNode }     from "./nodes/filterNode";
import { DelayNode }      from "./nodes/delayNode";
import "reactflow/dist/style.css";

const gridSize = 20;
const proOptions = { hideAttribution: true };

const nodeTypes = {
  customInput:  InputNode,
  llm:          LLMNode,
  customOutput: OutputNode,
  text:         TextNode,
  math:         MathNode,
  conditional:  ConditionalNode,
  transform:    TransformNode,
  filter:       FilterNode,
  delay:        DelayNode,
};

const selector = (state) => ({
  nodes:         state.nodes,
  edges:         state.edges,
  getNodeID:     state.getNodeID,
  addNode:       state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect:     state.onConnect,
});

export const PipelineUI = () => {
  const wrapperRef                  = useRef(null);
  const [rfInstance, setRfInstance] = useState(null);
  const showLog       = useStore((s) => s.showExecutionLog);
  const resetExecution = useStore((s) => s.resetExecution);
  const {
    nodes, edges, getNodeID, addNode,
    onNodesChange, onEdgesChange, onConnect,
  } = useStore(selector, shallow);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      if (!wrapperRef.current || !rfInstance) return;

      const bounds = wrapperRef.current.getBoundingClientRect();
      const raw    = event.dataTransfer.getData("application/reactflow");
      if (!raw) return;

      const { nodeType: type } = JSON.parse(raw);
      if (!type) return;

      const position = rfInstance.project({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });

      const nodeId = getNodeID(type);
      addNode({
        id:       nodeId,
        type,
        position,
        data:     { id: nodeId, nodeType: type },
      });
    },
    [rfInstance, getNodeID, addNode]
  );

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  return (
    <div
      ref={wrapperRef}
      style={{ position: "relative", width: "100%", height: "100%" }}
    >
      {/* Empty state */}
      {nodes.length === 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 5,
          }}
        >
          <div style={{ textAlign: "center", opacity: 0.3 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>⚡</div>
            <p style={{ color: "#fff", fontSize: 18, fontWeight: 600, margin: "0 0 6px" }}>
              Drop nodes to start building
            </p>
            <p style={{ color: "hsl(240 5% 60%)", fontSize: 13 }}>
              Drag any node from the top bar onto the canvas
            </p>
          </div>
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onInit={setRfInstance}
        nodeTypes={nodeTypes}
        proOptions={proOptions}
        snapGrid={[gridSize, gridSize]}
        snapToGrid
        connectionLineType="smoothstep"
        connectionLineStyle={{ stroke: "hsl(262 83% 58%)", strokeWidth: 2 }}
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: "hsl(262 83% 58%)", strokeWidth: 2 },
        }}
        deleteKeyCode={["Backspace", "Delete"]}
        fitView
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={gridSize}
          size={1}
          color="hsl(262 50% 20%)"
        />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            const map = {
              customInput: "hsl(217 91% 60%)",
              customOutput: "hsl(160 84% 39%)",
              llm: "hsl(262 83% 58%)",
              text: "hsl(38 92% 50%)",
              math: "hsl(330 81% 60%)",
              conditional: "hsl(187 85% 53%)",
              transform: "hsl(168 76% 42%)",
              filter: "hsl(24 94% 50%)",
              delay: "hsl(0 72% 51%)",
            };
            return map[node.type] || "hsl(240 5% 40%)";
          }}
          maskColor="hsl(240 10% 4% / 0.8)"
        />
      </ReactFlow>

      {/* Execution log panel */}
      {showLog && <ExecutionLog onClose={resetExecution} />}
    </div>
  );
};
