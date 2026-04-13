// sidebar.js — Saved Pipelines Panel
import { useState } from "react";
import { useStore } from "./store";
import {
  FolderOpen,
  Trash2,
  Edit3,
  Check,
  X,
  Plus,
  Clock,
  ChevronRight,
} from "lucide-react";

export const SavedSidebar = ({ isOpen, onClose }) => {
  const savedPipelines = useStore((s) => s.savedPipelines);
  const loadPipeline   = useStore((s) => s.loadPipeline);
  const deletePipeline = useStore((s) => s.deletePipeline);
  const renamePipeline = useStore((s) => s.renamePipeline);
  const clearCanvas    = useStore((s) => s.clearCanvas);

  const [editingId,   setEditingId]   = useState(null);
  const [editingName, setEditingName] = useState("");

  const startRename = (e, p) => {
    e.stopPropagation();
    setEditingId(p.id);
    setEditingName(p.name);
  };

  const confirmRename = (id) => {
    if (editingName.trim()) {
      renamePipeline(id, editingName.trim());
    }
    setEditingId(null);
  };

  const cancelRename = () => setEditingId(null);

  const formatDate = (iso) => {
    const d = new Date(iso);
    const now = new Date();
    const diffMin = Math.floor((now - d) / 60000);
    if (diffMin < 1)  return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffMin < 1440) return `${Math.floor(diffMin / 60)}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            zIndex: 40,
            backdropFilter: "blur(2px)",
          }}
        />
      )}

      {/* Drawer */}
      <aside
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "100vh",
          width: 300,
          zIndex: 50,
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          background: "rgba(15, 13, 26, 0.95)",
          borderRight: "1px solid hsl(262 50% 25% / 0.6)",
          backdropFilter: "blur(20px)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 20px 16px",
            borderBottom: "1px solid hsl(262 50% 20% / 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                background: "hsl(262 83% 58% / 0.15)",
                border: "1px solid hsl(262 83% 58% / 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FolderOpen size={15} color="hsl(262 83% 68%)" />
            </div>
            <div>
              <div style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}>
                Saved Pipelines
              </div>
              <div style={{ color: "hsl(240 5% 50%)", fontSize: 11 }}>
                {savedPipelines.length} saved
              </div>
            </div>
          </div>
          <button onClick={onClose} style={btnStyle}>
            <X size={16} />
          </button>
        </div>

        {/* New pipeline button */}
        <div style={{ padding: "12px 16px" }}>
          <button
            onClick={() => { clearCanvas(); onClose(); }}
            style={{
              width: "100%",
              padding: "9px 14px",
              border: "1px dashed hsl(262 83% 58% / 0.4)",
              borderRadius: 10,
              background: "hsl(262 83% 58% / 0.06)",
              color: "hsl(262 83% 68%)",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "hsl(262 83% 58% / 0.14)";
              e.currentTarget.style.borderColor = "hsl(262 83% 58% / 0.7)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "hsl(262 83% 58% / 0.06)";
              e.currentTarget.style.borderColor = "hsl(262 83% 58% / 0.4)";
            }}
          >
            <Plus size={14} />
            New Pipeline
          </button>
        </div>

        {/* Pipeline list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 10px 16px" }}>
          {savedPipelines.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "40px 20px",
                color: "hsl(240 5% 40%)",
              }}
            >
              <FolderOpen
                size={32}
                style={{ margin: "0 auto 10px", display: "block", opacity: 0.4 }}
              />
              <div style={{ fontSize: 13 }}>No saved pipelines yet.</div>
              <div style={{ fontSize: 11, marginTop: 4 }}>
                Build something and hit Save!
              </div>
            </div>
          ) : (
            savedPipelines.map((p) => (
              <div
                key={p.id}
                onClick={() => { loadPipeline(p); onClose(); }}
                style={{
                  marginBottom: 6,
                  borderRadius: 10,
                  border: "1px solid hsl(262 50% 22% / 0.5)",
                  background: "hsl(240 10% 9%)",
                  padding: "11px 13px",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  position: "relative",
                  overflow: "hidden",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "hsl(262 50% 15% / 0.6)";
                  e.currentTarget.style.borderColor = "hsl(262 83% 58% / 0.4)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "hsl(240 10% 9%)";
                  e.currentTarget.style.borderColor = "hsl(262 50% 22% / 0.5)";
                }}
              >
                {/* Name row */}
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                  {editingId === p.id ? (
                    <div
                      style={{ display: "flex", flex: 1, gap: 5, alignItems: "center" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        autoFocus
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") confirmRename(p.id);
                          if (e.key === "Escape") cancelRename();
                        }}
                        style={{
                          flex: 1,
                          background: "hsl(240 10% 14%)",
                          border: "1px solid hsl(262 83% 58%)",
                          borderRadius: 6,
                          padding: "3px 7px",
                          color: "#fff",
                          fontSize: 13,
                          outline: "none",
                        }}
                      />
                      <button onClick={() => confirmRename(p.id)} style={iconBtn}>
                        <Check size={12} color="hsl(142 76% 44%)" />
                      </button>
                      <button onClick={cancelRename} style={iconBtn}>
                        <X size={12} color="hsl(0 72% 51%)" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span
                        style={{
                          flex: 1,
                          color: "#fff",
                          fontSize: 13,
                          fontWeight: 600,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {p.name}
                      </span>
                      <button
                        onClick={(e) => startRename(e, p)}
                        title="Rename"
                        style={iconBtn}
                      >
                        <Edit3 size={12} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); deletePipeline(p.id); }}
                        title="Delete"
                        style={{ ...iconBtn, color: "hsl(0 72% 51%)" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "hsl(0 72% 51% / 0.15)")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                      >
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                </div>

                {/* Meta */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    fontSize: 10,
                    color: "hsl(240 5% 45%)",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
                    <Clock size={9} />
                    {formatDate(p.savedAt)}
                  </span>
                  <span>{p.nodes?.length ?? 0} nodes</span>
                  <span>{p.edges?.length ?? 0} edges</span>
                  <ChevronRight
                    size={10}
                    style={{ marginLeft: "auto", color: "hsl(262 83% 58% / 0.5)" }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </>
  );
};

// Shared micro-button styles
const btnStyle = {
  background: "none",
  border: "none",
  color: "hsl(240 5% 55%)",
  cursor: "pointer",
  padding: "6px",
  borderRadius: 7,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "color 0.15s, background 0.15s",
};

const iconBtn = {
  background: "transparent",
  border: "none",
  color: "hsl(240 5% 50%)",
  cursor: "pointer",
  padding: "3px 4px",
  borderRadius: 5,
  display: "flex",
  alignItems: "center",
  transition: "color 0.15s, background 0.15s",
};
