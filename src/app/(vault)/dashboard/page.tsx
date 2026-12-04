import { DashboardClock, DashboardEmptyStates, DashboardNavigation, DashboardStatus, StatisticCard } from "@/components/dashboard";
import { Card } from "@/components/ui";
import { getDashboardSnapshot } from "@/lib/dashboard/snapshot";

const statisticLabels = [
  ["folders", "Folders"],
  ["pictures", "Pictures"],
  ["albums", "Albums"],
  ["videos", "Videos"],
  ["notes", "Notes"],
  ["credentials", "Credentials"],
  ["documents", "Documents"],
] as const;

export default async function DashboardPage() {
  const snapshot = await getDashboardSnapshot();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-3 border-b border-cyan-400/20 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="hud-label">Private vault control room</p>
          <h1 className="hud-display mt-2 text-3xl font-semibold text-[var(--hud-white)] sm:text-4xl">
            PARAVOX Dashboard
          </h1>
        </div>
        <Card eyebrow="Local time" className="sm:min-w-64">
          <DashboardClock iso={snapshot.nowIso} timeZone={snapshot.timezone} />
        </Card>
      </header>

      <DashboardNavigation />

      <section aria-labelledby="system-status-heading" className="flex flex-col gap-4">
        <h2 id="system-status-heading" className="hud-label">System status</h2>
        <DashboardStatus statuses={snapshot.statuses} />
      </section>

      <section aria-labelledby="vault-statistics-heading" className="flex flex-col gap-4">
        <h2 id="vault-statistics-heading" className="hud-label">Vault statistics</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {statisticLabels.map(([key, label]) => (
            <StatisticCard key={key} label={label} value={snapshot.counts[key]} />
          ))}
          <StatisticCard label="Used storage" value={snapshot.storage.used} />
          <StatisticCard label="Available storage" value={snapshot.storage.available} />
        </div>
      </section>

      <section aria-labelledby="getting-started-heading" className="flex flex-col gap-4">
        <h2 id="getting-started-heading" className="hud-label">Getting started</h2>
        <DashboardEmptyStates />
      </section>
    </main>
  );
}
