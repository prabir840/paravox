import type { DashboardStatus } from "@/lib/dashboard/snapshot";

type StatusBadgeProps = {
  status: DashboardStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const isOperational = status.state === "operational";

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span
        className={isOperational ? "text-[var(--hud-cyan-bright)]" : "text-[var(--hud-orange)]"}
      >
        <span aria-hidden="true">{isOperational ? "●" : "○"}</span>{" "}
        {isOperational ? "Operational" : "Not configured"}
      </span>
      <span className="text-[var(--hud-muted)]">{status.detail}</span>
    </div>
  );
}
