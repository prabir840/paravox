"use client";

import { useEffect, useRef, type ReactNode } from "react";

type DialogProps = {
  open: boolean;
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
};

export function Dialog({ open, title, description, children, onClose }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-describedby={description ? "dialog-description" : undefined}
      aria-labelledby="dialog-title"
      onCancel={onClose}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-lg border border-cyan-400/45 bg-[var(--hud-panel-raised)] p-0 text-[var(--hud-white)] shadow-[var(--hud-glow-cyan)] backdrop:bg-black/75"
    >
      <div className="border-b border-cyan-400/20 px-5 py-4">
        <h2 id="dialog-title" className="text-xl font-semibold">{title}</h2>
        {description ? <p id="dialog-description" className="mt-2 text-sm text-[var(--hud-muted)]">{description}</p> : null}
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
