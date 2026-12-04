# Task 2 review package

## Commits

bff2651 feat: add dashboard status components

## Diff

diff --git a/src/components/dashboard/dashboard-clock.tsx b/src/components/dashboard/dashboard-clock.tsx
new file mode 100644
index 0000000..8d0bcbc
--- /dev/null
+++ b/src/components/dashboard/dashboard-clock.tsx
@@ -0,0 +1,38 @@
+"use client";
+
+import { useEffect, useState } from "react";
+
+type DashboardClockProps = {
+  iso: string;
+  timeZone: string;
+};
+
+function formatTime(iso: string, timeZone: string) {
+  return new Intl.DateTimeFormat("en-IN", {
+    dateStyle: "medium",
+    timeStyle: "short",
+    timeZone,
+  }).format(new Date(iso));
+}
+
+export function DashboardClock({ iso, timeZone }: DashboardClockProps) {
+  const [currentIso, setCurrentIso] = useState(iso);
+
+  useEffect(() => {
+    const interval = window.setInterval(() => {
+      setCurrentIso(new Date().toISOString());
+    }, 60_000);
+
+    return () => window.clearInterval(interval);
+  }, []);
+
+  useEffect(() => {
+    setCurrentIso(iso);
+  }, [iso]);
+
+  return (
+    <time dateTime={currentIso} aria-live="polite">
+      {formatTime(currentIso, timeZone)}
+    </time>
+  );
+}
diff --git a/src/components/dashboard/dashboard-status.tsx b/src/components/dashboard/dashboard-status.tsx
new file mode 100644
index 0000000..5efe603
--- /dev/null
+++ b/src/components/dashboard/dashboard-status.tsx
@@ -0,0 +1,26 @@
+import { Card } from "@/components/ui";
+import type { DashboardSnapshot } from "@/lib/dashboard/snapshot";
+import { StatusBadge } from "./status-badge";
+
+type DashboardStatusProps = {
+  statuses: DashboardSnapshot["statuses"];
+};
+
+const statusLabels: Array<[keyof DashboardStatusProps["statuses"], string]> = [
+  ["database", "Database"],
+  ["application", "Application"],
+  ["backup", "Backup"],
+  ["heartbeat", "Heartbeat"],
+];
+
+export function DashboardStatus({ statuses }: DashboardStatusProps) {
+  return (
+    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
+      {statusLabels.map(([key, label]) => (
+        <Card key={key} title={label}>
+          <StatusBadge status={statuses[key]} />
+        </Card>
+      ))}
+    </div>
+  );
+}
diff --git a/src/components/dashboard/statistic-card.tsx b/src/components/dashboard/statistic-card.tsx
new file mode 100644
index 0000000..8d6ad31
--- /dev/null
+++ b/src/components/dashboard/statistic-card.tsx
@@ -0,0 +1,17 @@
+import { Card } from "@/components/ui";
+import type { DashboardValue } from "@/lib/dashboard/snapshot";
+
+type StatisticCardProps = {
+  label: string;
+  value: DashboardValue;
+};
+
+export function StatisticCard({ label, value }: StatisticCardProps) {
+  return (
+    <Card title={label}>
+      <p className="text-3xl font-semibold text-[var(--hud-white)]">
+        {value.state === "value" ? value.value : "Not configured"}
+      </p>
+    </Card>
+  );
+}
diff --git a/src/components/dashboard/status-badge.tsx b/src/components/dashboard/status-badge.tsx
new file mode 100644
index 0000000..a3143ef
--- /dev/null
+++ b/src/components/dashboard/status-badge.tsx
@@ -0,0 +1,21 @@
+import type { DashboardStatus } from "@/lib/dashboard/snapshot";
+
+type StatusBadgeProps = {
+  status: DashboardStatus;
+};
+
+export function StatusBadge({ status }: StatusBadgeProps) {
+  const isOperational = status.state === "operational";
+
+  return (
+    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
+      <span
+        className={isOperational ? "text-emerald-300" : "text-[var(--hud-orange)]"}
+      >
+        <span aria-hidden="true">{isOperational ? "?" : "?"}</span>{" "}
+        {isOperational ? "Operational" : "Not configured"}
+      </span>
+      <span className="text-[var(--hud-muted)]">{status.detail}</span>
+    </div>
+  );
+}
diff --git a/tests/unit/dashboard-components.test.tsx b/tests/unit/dashboard-components.test.tsx
new file mode 100644
index 0000000..16d321d
--- /dev/null
+++ b/tests/unit/dashboard-components.test.tsx
@@ -0,0 +1,68 @@
+import { act, cleanup, render, screen } from "@testing-library/react";
+import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
+import { DashboardClock } from "@/components/dashboard/dashboard-clock";
+import { DashboardStatus } from "@/components/dashboard/dashboard-status";
+import { StatisticCard } from "@/components/dashboard/statistic-card";
+
+const statuses = {
+  database: { state: "operational" as const, detail: "Database reachable" },
+  application: { state: "operational" as const, detail: "Application reachable" },
+  backup: { state: "not-configured" as const, detail: "Backup monitoring not configured" },
+  heartbeat: { state: "not-configured" as const, detail: "Heartbeat monitoring not configured" },
+};
+
+describe("dashboard components", () => {
+  beforeEach(() => {
+    vi.useFakeTimers();
+  });
+
+  afterEach(() => {
+    cleanup();
+    vi.useRealTimers();
+  });
+
+  test("renders configured and unavailable statistics", () => {
+    render(
+      <>
+        <StatisticCard label="Pictures" value={{ state: "value", value: 42 }} />
+        <StatisticCard label="Videos" value={{ state: "not-configured" }} />
+      </>,
+    );
+
+    expect(screen.getByText("42")).toBeDefined();
+    expect(screen.getByText("Not configured")).toBeDefined();
+  });
+
+  test("renders a semantic time with the supplied ISO date", () => {
+    render(<DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="Asia/Kolkata" />);
+
+    const time = screen.getByRole("time");
+    expect(time.getAttribute("dateTime")).toBe("2026-12-03T12:00:00.000Z");
+    expect(time.getAttribute("aria-live")).toBe("polite");
+    expect(time.textContent).toContain("Dec");
+  });
+
+  test("exposes operational and unavailable status text", () => {
+    render(<DashboardStatus statuses={statuses} />);
+
+    expect(screen.getAllByText("Operational")).toHaveLength(2);
+    expect(screen.getAllByText("Not configured")).toHaveLength(2);
+    expect(screen.getByText("Database reachable")).toBeDefined();
+    expect(screen.getByText("Backup monitoring not configured")).toBeDefined();
+  });
+
+  test("cleans up its minute interval on unmount", () => {
+    const clearIntervalSpy = vi.spyOn(window, "clearInterval");
+    const { unmount } = render(
+      <DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="Asia/Kolkata" />,
+    );
+
+    act(() => {
+      vi.advanceTimersByTime(60_000);
+    });
+    unmount();
+
+    expect(clearIntervalSpy).toHaveBeenCalledOnce();
+    clearIntervalSpy.mockRestore();
+  });
+});
