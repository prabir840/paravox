import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: ReactNode;
};

export function EmptyState({ title, description, icon }: EmptyStateProps) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center border border-dashed border-cyan-400/25 bg-[var(--hud-panel)]/60 px-6 py-10 text-center">
      {icon ? <div className="mb-4 text-cyan-300" aria-hidden="true">{icon}</div> : null}
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-[var(--hud-muted)]">{description}</p>
    </div>
  );
}
