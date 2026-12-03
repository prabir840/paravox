import { Card } from "@/components/ui";
import type { DashboardSnapshot } from "@/lib/dashboard/snapshot";
import { StatusBadge } from "./status-badge";

type DashboardStatusProps = {
  statuses: DashboardSnapshot["statuses"];
};

const statusLabels: Array<[keyof DashboardStatusProps["statuses"], string]> = [
  ["database", "Database"],
  ["application", "Application"],
  ["backup", "Backup"],
  ["heartbeat", "Heartbeat"],
];

export function DashboardStatus({ statuses }: DashboardStatusProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statusLabels.map(([key, label]) => (
        <Card key={key} title={label}>
          <StatusBadge status={statuses[key]} />
        </Card>
      ))}
    </div>
  );
}
