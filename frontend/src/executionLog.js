// executionLog.js — live step-by-step log panel
import { useStore } from "./store";
import { CheckCircle2, Loader2, XCircle, Terminal, X } from "lucide-react";

const STATUS_ICON = {
  running: <Loader2 size={11} color="hsl(217 91% 60%)" style={{ animation: "spin 1s linear infinite" }} />,
  success: <CheckCircle2 size={11} color="hsl(142 76% 44%)" />,
  error:   <XCircle size={11} color="hsl(0 72% 51%)" />,
};

const STATUS_COLOR = {
  running: "hsl(217 91% 60%)",
  success: "hsl(142 76% 44%)",
  error:   "hsl(0 72% 51%)",
};

const TYPE_EMOJI = {
  customInput: "📥", customOutput: "📤", llm: "🤖",
  text: "📝", math: "➕", conditional: "🔀",
  transform: "🔄", filter: "🔍", delay: "⏱️",
};

export const ExecutionLog = ({ onClose }) => {
  const log       = useStore((s) => s.executionLog);
  const isRunning = useStore((s) => s.isRunning);

  if (log.length === 0 && !isRunning) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 16,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 20,
        width: "min(520px, 90vw)",
        background: "rgba(8, 6, 20, 0.93)",
        border: "1px solid hsl(262 50% 25% / 0.6)",
        borderRadius: 14,
        backdropFilter: "blur(20px)",
        boxShadow: "0 16px 48px rgba(0,0,0,0.5), 0 0 0 1px hsl(262 50% 20% / 0.3)",
        overflow: "hidden",
        animation: "slideUp 0.25s ease-out",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 14px",
          borderBottom: "1px solid hsl(262 50% 20% / 0.5)",
          background: "hsl(262 50% 10% / 0.4)",
        }}
      >
        <Terminal size={13} color="hsl(262 83% 68%)" />
        <span style={{ color: "#fff", fontSize: 12, fontWeight: 700, flex: 1 }}>
          Execution Log
        </span>
        {isRunning && (
          <span
            style={{
              fontSize: 10,
              color: "hsl(142 76% 44%)",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <Loader2 size={9} style={{ animation: "spin 1s linear infinite" }} />
            running
          </span>
        )}
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            color: "hsl(240 5% 50%)",
            cursor: "pointer",
            padding: "2px",
            display: "flex",
            borderRadius: 4,
          }}
        >
          <X size={13} />
        </button>
      </div>

      {/* Steps */}
      <div style={{ maxHeight: 180, overflowY: "auto", padding: "8px 0" }}>
        {log.map((step, i) => (
          <div
            key={step.nodeId}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "6px 14px",
              animation: "fadeIn 0.2s ease-out",
              borderBottom:
                i < log.length - 1
                  ? "1px solid hsl(240 10% 12%)"
                  : "none",
            }}
          >
            {/* Step number */}
            <span
              style={{
                fontSize: 9,
                fontWeight: 700,
                color: "hsl(240 5% 40%)",
                minWidth: 18,
                fontFamily: "monospace",
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>

            {/* Type emoji */}
            <span style={{ fontSize: 12, flexShrink: 0 }}>
              {TYPE_EMOJI[step.label] || "⚙️"}
            </span>

            {/* Node label */}
            <span
              style={{
                flex: 1,
                fontSize: 12,
                color: "hsl(0 0% 80%)",
                fontFamily: "monospace",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {step.nodeId}
            </span>

            {/* Time */}
            <span style={{ fontSize: 10, color: "hsl(240 5% 40%)" }}>
              {step.time}
            </span>

            {/* Status */}
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              {STATUS_ICON[step.status]}
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: STATUS_COLOR[step.status],
                  textTransform: "uppercase",
                }}
              >
                {step.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
