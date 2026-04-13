// nodes/BaseNode.js — execution-aware node shell
import { Handle, NodeResizer } from "reactflow";
import { useStore } from "../store";
import { X, CheckCircle, XCircle, Zap } from "lucide-react";

// Status → visual config
const STATUS_CONFIG = {
  idle: {
    borderColor: null, // uses accentColor
    glowColor: null,
    badge: null,
  },
  running: {
    borderColor: "hsl(217 91% 60%)",
    glowColor: "hsl(217 91% 60%)",
    badge: (
      <span className="exec-badge running-badge">
        <Zap size={9} />
        running
      </span>
    ),
  },
  success: {
    borderColor: "hsl(142 76% 44%)",
    glowColor: "hsl(142 76% 44%)",
    badge: (
      <span className="exec-badge success-badge">
        <CheckCircle size={9} />
        done
      </span>
    ),
  },
  error: {
    borderColor: "hsl(0 72% 51%)",
    glowColor: "hsl(0 72% 51%)",
    badge: (
      <span className="exec-badge error-badge">
        <XCircle size={9} />
        error
      </span>
    ),
  },
};

export const BaseNode = ({
  id,
  title,
  icon,
  handles = [],
  children,
  accentColor = "hsl(262 83% 58%)",
  selected,
}) => {
  const edges = useStore((s) => s.edges);
  const onNodesChange = useStore((s) => s.onNodesChange);
  const onEdgesChange = useStore((s) => s.onEdgesChange);
  const executionState = useStore((s) => s.executionState);

  const status = executionState[id] || "idle";
  const cfg = STATUS_CONFIG[status];

  const borderColor = cfg.borderColor || accentColor;
  const glowColor = cfg.glowColor || accentColor;

  const handleDelete = () => {
    onNodesChange([{ id, type: "remove" }]);
    edges
      .filter((e) => e.source === id || e.target === id)
      .forEach((e) => onEdgesChange([{ id: e.id, type: "remove" }]));
  };

  return (
    <div
      className={`node-shell ${status !== "idle" ? `node-${status}` : ""}`}
      style={{
        position: "relative",
        minWidth: 220,
        borderRadius: 14,
        border: `2px solid ${borderColor}`,
        padding: "14px 16px",
        background:
          "linear-gradient(135deg, hsl(240 10% 10%) 0%, hsl(240 10% 7%) 100%)",
        boxShadow:
          status === "running"
            ? `0 0 0 3px ${glowColor}33, 0 4px 24px ${glowColor}44, 0 0 50px ${glowColor}22`
            : `0 4px 20px ${glowColor}33, 0 0 40px ${glowColor}11`,
        transition:
          "border-color 0.3s ease, box-shadow 0.3s ease, transform 0.2s ease",
        transform: status === "running" ? "scale(1.02)" : "scale(1)",
      }}
    >
      <NodeResizer
        color={accentColor}
        isVisible={selected}
        minWidth={180}
        minHeight={80}
      />

      {/* Delete button */}
      <button
        onClick={handleDelete}
        title="Delete node"
        style={{
          position: "absolute",
          top: -10,
          right: -10,
          zIndex: 10,
          width: 22,
          height: 22,
          borderRadius: "50%",
          border: "2px solid hsl(240 10% 4%)",
          background: "hsl(0 62% 50%)",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          transition: "transform 0.15s, background 0.15s",
          padding: 0,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.2)";
          e.currentTarget.style.background = "hsl(0 72% 60%)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.background = "hsl(0 62% 50%)";
        }}
      >
        <X size={11} strokeWidth={3} />
      </button>

      {/* Execution status badge */}
      {cfg.badge && (
        <div
          style={{
            position: "absolute",
            top: -11,
            left: 12,
            zIndex: 10,
          }}
        >
          {cfg.badge}
        </div>
      )}

      {/* Handles */}
      {handles.map((handle, idx) => (
        <Handle
          key={`${id}-${handle.id || idx}`}
          type={handle.type}
          position={handle.position}
          id={`${id}-${handle.id}`}
          style={{
            background:
              handle.type === "source"
                ? "hsl(160 84% 39%)"
                : "hsl(217 91% 60%)",
            width: 14,
            height: 14,
            border: "3px solid hsl(240 10% 4%)",
            boxShadow: `0 0 10px ${
              handle.type === "source"
                ? "hsl(160 84% 39%)"
                : "hsl(217 91% 60%)"
            }66`,
            transition: "transform 0.2s",
            ...handle.style,
          }}
        />
      ))}

      {/* Title bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 7,
          marginBottom: 12,
          paddingBottom: 10,
          borderBottom: `1px solid ${borderColor}44`,
        }}
      >
        {icon && <span style={{ fontSize: 15 }}>{icon}</span>}
        <span style={{ color: borderColor, fontSize: 13, fontWeight: 700 }}>
          {title}
        </span>
      </div>

      {/* Children */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {children}
      </div>
    </div>
  );
};

// ── Field helper ────────────────────────────────────────────────────────────

export const createField = (label, value, onChange, type = "text", options = []) => {
  const base = {
    width: "100%",
    borderRadius: 8,
    border: "1px solid hsl(240 10% 20%)",
    background: "hsl(240 10% 12%)",
    padding: "7px 10px",
    color: "hsl(0 0% 90%)",
    fontSize: 12,
    outline: "none",
    transition: "border-color 0.2s",
    fontFamily: "inherit",
    boxSizing: "border-box",
  };

  const focusStyle = (e) =>
    (e.target.style.borderColor = "hsl(262 83% 58%)");
  const blurStyle = (e) =>
    (e.target.style.borderColor = "hsl(240 10% 20%)");

  const labelEl = (
    <span
      style={{
        display: "block",
        marginBottom: 4,
        fontSize: 10,
        fontWeight: 600,
        color: "hsl(240 5% 55%)",
        textTransform: "uppercase",
        letterSpacing: "0.5px",
      }}
    >
      {label}
    </span>
  );

  if (type === "select") {
    return (
      <label style={{ display: "block" }}>
        {labelEl}
        <select
          value={value}
          onChange={onChange}
          onFocus={focusStyle}
          onBlur={blurStyle}
          style={{ ...base, cursor: "pointer" }}
        >
          {options.map((opt) => (
            <option key={opt} value={opt} style={{ background: "hsl(240 10% 10%)" }}>
              {opt}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (type === "textarea") {
    return (
      <label style={{ display: "block" }}>
        {labelEl}
        <textarea
          value={value}
          onChange={onChange}
          onFocus={focusStyle}
          onBlur={blurStyle}
          style={{ ...base, minHeight: 72, resize: "vertical", fontFamily: "monospace" }}
        />
      </label>
    );
  }

  return (
    <label style={{ display: "block" }}>
      {labelEl}
      <input
        type={type}
        value={value}
        onChange={onChange}
        onFocus={focusStyle}
        onBlur={blurStyle}
        style={base}
      />
    </label>
  );
};
