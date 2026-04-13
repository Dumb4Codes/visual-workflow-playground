// toolbar.js — Main top bar with controls
import { useState, useRef, useEffect } from "react";
import { useStore } from "./store";
import {
  Play,
  Save,
  FolderOpen,
  Zap,
  Loader2,
  Edit2,
  Check,
  RotateCcw,
  Sparkles,
} from "lucide-react";

// Node palette data (same as original)
const NODE_TYPES = [
  { type: "customInput",  label: "Input",       icon: "📥", color: "hsl(217 91% 60%)" },
  { type: "customOutput", label: "Output",      icon: "📤", color: "hsl(160 84% 39%)" },
  { type: "llm",          label: "LLM",         icon: "🤖", color: "hsl(262 83% 58%)" },
  { type: "text",         label: "Text",        icon: "📝", color: "hsl(38 92% 50%)"  },
  { type: "math",         label: "Math",        icon: "➕", color: "hsl(330 81% 60%)" },
  { type: "conditional",  label: "If/Else",     icon: "🔀", color: "hsl(187 85% 53%)" },
  { type: "transform",    label: "Transform",   icon: "🔄", color: "hsl(168 76% 42%)" },
  { type: "filter",       label: "Filter",      icon: "🔍", color: "hsl(24 94% 50%)"  },
  { type: "delay",        label: "Delay",       icon: "⏱️", color: "hsl(0 72% 51%)"   },
];

// Draggable palette chip
const NodeChip = ({ type, label, icon, color }) => {
  const onDragStart = (e) => {
    e.dataTransfer.setData(
      "application/reactflow",
      JSON.stringify({ nodeType: type })
    );
    e.dataTransfer.effectAllowed = "move";
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      title={`Drag to add ${label}`}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 5,
        padding: "5px 10px",
        borderRadius: 8,
        border: `1.5px solid ${color}44`,
        background: `${color}14`,
        cursor: "grab",
        userSelect: "none",
        fontSize: 12,
        fontWeight: 600,
        color: color,
        transition: "all 0.2s",
        whiteSpace: "nowrap",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = `${color}28`;
        e.currentTarget.style.transform = "translateY(-1px)";
        e.currentTarget.style.boxShadow = `0 4px 12px ${color}30`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = `${color}14`;
        e.currentTarget.style.transform = "none";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <span style={{ fontSize: 12 }}>{icon}</span>
      {label}
    </div>
  );
};

// Editable pipeline name
const PipelineName = () => {
  const name    = useStore((s) => s.currentPipelineName);
  const setName = useStore((s) => s.setPipelineName);
  const [editing, setEditing] = useState(false);
  const [draft,   setDraft]   = useState(name);
  const inputRef = useRef(null);

  useEffect(() => { setDraft(name); }, [name]);

  const confirm = () => {
    if (draft.trim()) setName(draft.trim());
    setEditing(false);
  };

  if (editing) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <input
          ref={inputRef}
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter")  confirm();
            if (e.key === "Escape") { setDraft(name); setEditing(false); }
          }}
          style={{
            background: "hsl(240 10% 14%)",
            border: "1px solid hsl(262 83% 58%)",
            borderRadius: 7,
            padding: "4px 9px",
            color: "#fff",
            fontSize: 14,
            fontWeight: 600,
            outline: "none",
            width: 180,
          }}
        />
        <button onClick={confirm} style={microBtn} title="Confirm">
          <Check size={13} color="hsl(142 76% 44%)" />
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setEditing(true)}
      title="Rename pipeline"
      style={{
        background: "none",
        border: "none",
        display: "flex",
        alignItems: "center",
        gap: 6,
        cursor: "pointer",
        padding: "4px 6px",
        borderRadius: 7,
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "hsl(240 10% 14%)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
    >
      <span style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}>{name}</span>
      <Edit2 size={12} color="hsl(240 5% 50%)" />
    </button>
  );
};

// ── Main Toolbar ───────────────────────────────────────────────────────────

export const PipelineToolbar = ({ onOpenSidebar }) => {
  const isRunning       = useStore((s) => s.isRunning);
  const runPipeline     = useStore((s) => s.runPipeline);
  const savePipeline    = useStore((s) => s.savePipeline);
  const resetExec       = useStore((s) => s.resetExecution);
  const nodes           = useStore((s) => s.nodes);
  const executionState  = useStore((s) => s.executionState);
  const hasExecState    = Object.keys(executionState).length > 0;

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "0 16px",
        height: 58,
        background: "rgba(8, 6, 18, 0.96)",
        borderBottom: "1px solid hsl(262 50% 22% / 0.6)",
        backdropFilter: "blur(12px)",
        flexShrink: 0,
        position: "relative",
        zIndex: 10,
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <div
          style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            background: "linear-gradient(135deg, hsl(262 83% 58%), hsl(217 91% 60%))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 16px hsl(262 83% 58% / 0.4)",
          }}
        >
          <Zap size={16} color="#fff" />
        </div>
        <span
          style={{
            color: "#fff",
            fontWeight: 800,
            fontSize: 15,
            letterSpacing: "-0.3px",
          }}
        >
          FlowForge
        </span>
      </div>

      {/* Separator */}
      <div style={{ width: 1, height: 28, background: "hsl(262 50% 25% / 0.5)", flexShrink: 0 }} />

      {/* Pipeline name */}
      <PipelineName />

      {/* Separator */}
      <div style={{ width: 1, height: 28, background: "hsl(262 50% 25% / 0.5)", flexShrink: 0 }} />

      {/* Node palette */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 5,
          overflowX: "auto",
          flex: 1,
          padding: "2px 0",
        }}
      >
        <Sparkles size={12} color="hsl(262 83% 58%)" style={{ flexShrink: 0 }} />
        {NODE_TYPES.map((n) => (
          <NodeChip key={n.type} {...n} />
        ))}
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", alignItems: "center", gap: 7, flexShrink: 0 }}>
        {/* Saved pipelines */}
        <button
          onClick={onOpenSidebar}
          title="Saved Pipelines"
          style={actionBtn("hsl(240 10% 16%)", "hsl(240 10% 22%)")}
        >
          <FolderOpen size={14} />
          <span>Pipelines</span>
        </button>

        {/* Reset */}
        {hasExecState && (
          <button
            onClick={resetExec}
            title="Reset execution state"
            style={actionBtn("hsl(240 10% 14%)", "hsl(240 10% 20%)")}
          >
            <RotateCcw size={13} />
          </button>
        )}

        {/* Save */}
        <button
          onClick={savePipeline}
          disabled={nodes.length === 0}
          title="Save pipeline (localStorage)"
          style={{
            ...actionBtn("hsl(240 10% 16%)", "hsl(240 10% 22%)"),
            opacity: nodes.length === 0 ? 0.45 : 1,
            cursor: nodes.length === 0 ? "not-allowed" : "pointer",
          }}
        >
          <Save size={14} />
          <span>Save</span>
        </button>

        {/* Run */}
        <button
          onClick={runPipeline}
          disabled={isRunning || nodes.length === 0}
          title="Validate & run pipeline"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            padding: "7px 16px",
            borderRadius: 9,
            border: "none",
            background: isRunning
              ? "hsl(142 76% 36% / 0.5)"
              : "linear-gradient(135deg, hsl(142 76% 36%), hsl(142 76% 28%))",
            color: "#fff",
            fontSize: 13,
            fontWeight: 700,
            cursor: isRunning || nodes.length === 0 ? "not-allowed" : "pointer",
            boxShadow: isRunning ? "none" : "0 2px 12px hsl(142 76% 36% / 0.4)",
            transition: "all 0.2s",
            opacity: nodes.length === 0 ? 0.45 : 1,
            letterSpacing: "0.2px",
          }}
          onMouseEnter={(e) => {
            if (!isRunning && nodes.length > 0) {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 4px 18px hsl(142 76% 36% / 0.55)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "none";
            e.currentTarget.style.boxShadow = (!isRunning && nodes.length > 0)
              ? "0 2px 12px hsl(142 76% 36% / 0.4)"
              : "none";
          }}
        >
          {isRunning ? (
            <>
              <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
              Running…
            </>
          ) : (
            <>
              <Play size={14} />
              Run
            </>
          )}
        </button>
      </div>
    </header>
  );
};

// ── Shared helpers ─────────────────────────────────────────────────────────

const microBtn = {
  background: "none",
  border: "none",
  cursor: "pointer",
  padding: "3px",
  display: "flex",
  alignItems: "center",
  borderRadius: 5,
};

const actionBtn = (bg, hover) => ({
  display: "flex",
  alignItems: "center",
  gap: 6,
  padding: "6px 12px",
  borderRadius: 8,
  border: "1px solid hsl(262 50% 25% / 0.5)",
  background: bg,
  color: "hsl(0 0% 82%)",
  fontSize: 12,
  fontWeight: 600,
  cursor: "pointer",
  transition: "all 0.15s",
});
