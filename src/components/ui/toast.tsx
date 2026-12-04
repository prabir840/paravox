"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type ToastTone = "success" | "error" | "warning" | "info";
type ToastInput = { message: string; tone?: ToastTone };
type ToastItem = ToastInput & { id: number };
type ToastContextValue = { showToast: (input: ToastInput) => void };

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const showToast = useCallback((input: ToastInput) => {
    const id = Date.now();
    setToasts((current) => [...current, { ...input, id }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 5000);
  }, []);
  const value = useMemo(() => ({ showToast }), [showToast]);

  return <ToastContext.Provider value={value}>{children}<div className="fixed right-4 top-4 z-50 flex w-[min(24rem,calc(100%-2rem))] flex-col gap-2" aria-live="polite">
    {toasts.map((toast) => <div key={toast.id} role="status" className="border border-cyan-400/40 bg-[var(--hud-panel-raised)] px-4 py-3 text-sm text-white shadow-[var(--hud-glow-cyan)]">{toast.message}</div>)}
  </div></ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
