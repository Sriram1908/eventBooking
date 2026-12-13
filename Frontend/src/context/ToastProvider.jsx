import { useCallback, useEffect, useMemo, useState } from "react";
import { ToastContext } from "./toastContext";

const DURATION_MS = 4500;
let nextId = 1;

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const accent = toast.kind === "error" ? "border-l-vermilion" : "border-l-pine";
  return (
    <div
      role={toast.kind === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded border border-l-4 border-ink/30 ${accent} bg-paper-deep px-4 py-3 font-mono text-sm shadow-[4px_4px_0_0_rgba(23,20,15,0.85)]`}
    >
      <p className="flex-1">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss message"
        className="text-ink-soft hover:text-ink"
      >
        ✕
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  const push = useCallback(
    (kind, message) => setToasts((all) => [...all.slice(-3), { id: nextId++, kind, message }]),
    []
  );
  const api = useMemo(
    () => ({ success: (m) => push("success", m), error: (m) => push("error", m) }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-3 [&>*]:pointer-events-auto">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}