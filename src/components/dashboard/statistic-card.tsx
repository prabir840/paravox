import { Card } from "@/components/ui";
import type { DashboardValue } from "@/lib/dashboard/snapshot";

type StatisticCardProps = {
  label: string;
  value: DashboardValue;
};

export function StatisticCard({ label, value }: StatisticCardProps) {
  return (
    <Card title={label}>
      <p className="text-3xl font-semibold text-[var(--hud-white)]">
        {value.state === "value" ? value.value : "Not configured"}
      </p>
    </Card>
  );
}
