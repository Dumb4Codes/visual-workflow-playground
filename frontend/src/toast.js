// toast.js — Toast notification component
import { useStore } from "./store";
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from "lucide-react";

const TOAST_CONFIG = {
  success: {
    icon: <CheckCircle2 size={15} />,
    bg: "hsl(142 76% 36% / 0.12)",
    border: "hsl(142 76% 44% / 0.4)",
    iconColor: "hsl(142 76% 44%)",
    barColor: "hsl(142 76% 44%)",
  },
  error: {
    icon: <AlertCircle size={15} />,
    bg: "hsl(0 72% 40% / 0.12)",
    border: "hsl(0 72% 51% / 0.4)",
    iconColor: "hsl(0 72% 60%)",
    barColor: "hsl(0 72% 51%)",
  },
  info: {
    icon: <Info size={15} />,
    bg: "hsl(217 91% 50% / 0.10)",
    border: "hsl(217 91% 60% / 0.35)",
    iconColor: "hsl(217 91% 65%)",
    barColor: "hsl(217 91% 60%)",
  },
  warning: {
    icon: <AlertTriangle size={15} />,
    bg: "hsl(38 92% 44% / 0.10)",
    border: "hsl(38 92% 50% / 0.35)",
    iconColor: "hsl(38 92% 55%)",
    barColor: "hsl(38 92% 50%)",
  },
};

export const ToastContainer = () => {
  const toasts      = useStore((s) => s.toasts);
  const removeToast = useStore((s) => s.removeToast);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        pointerEvents: "none",
      }}
    >
      {toasts.map((toast) => {
        const cfg = TOAST_CONFIG[toast.type] || TOAST_CONFIG.info;

        return (
          <div
            key={toast.id}
            className="toast-enter"
            style={{
              pointerEvents: "all",
              display: "flex",
              alignItems: "center",
              gap: 10,
              minWidth: 260,
              maxWidth: 360,
              padding: "12px 14px",
              borderRadius: 12,
              border: `1px solid ${cfg.border}`,
              background: `rgba(12, 10, 22, 0.92)`,
              backdropFilter: "blur(16px)",
              boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px ${cfg.border}`,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Left color bar */}
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: 3,
                background: cfg.barColor,
                borderRadius: "12px 0 0 12px",
              }}
            />

            {/* Tinted bg overlay */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: cfg.bg,
                pointerEvents: "none",
              }}
            />

            {/* Icon */}
            <span
              style={{
                color: cfg.iconColor,
                flexShrink: 0,
                position: "relative",
                zIndex: 1,
              }}
            >
              {cfg.icon}
            </span>

            {/* Message */}
            <span
              style={{
                flex: 1,
                color: "hsl(0 0% 90%)",
                fontSize: 13,
                lineHeight: 1.4,
                position: "relative",
                zIndex: 1,
              }}
            >
              {toast.message}
            </span>

            {/* Close button */}
            <button
              onClick={() => removeToast(toast.id)}
              style={{
                background: "none",
                border: "none",
                color: "hsl(240 5% 50%)",
                cursor: "pointer",
                padding: "2px",
                display: "flex",
                alignItems: "center",
                flexShrink: 0,
                position: "relative",
                zIndex: 1,
                borderRadius: 4,
                transition: "color 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "hsl(240 5% 50%)")
              }
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
