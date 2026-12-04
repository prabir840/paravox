# Task 3 review package

## Commits

6e5bfdb docs: report dashboard task 3
1cc94c4 feat: add protected dashboard empty states

## Diff

diff --git a/src/app/(vault)/dashboard/page.tsx b/src/app/(vault)/dashboard/page.tsx
new file mode 100644
index 0000000..ff8179c
--- /dev/null
+++ b/src/app/(vault)/dashboard/page.tsx
@@ -0,0 +1,54 @@
+import { DashboardClock, DashboardEmptyStates, DashboardStatus, StatisticCard } from "@/components/dashboard";
+import { Card } from "@/components/ui";
+import { getDashboardSnapshot } from "@/lib/dashboard/snapshot";
+
+const statisticLabels = [
+  ["folders", "Folders"],
+  ["pictures", "Pictures"],
+  ["albums", "Albums"],
+  ["videos", "Videos"],
+  ["notes", "Notes"],
+  ["credentials", "Credentials"],
+  ["documents", "Documents"],
+] as const;
+
+export default async function DashboardPage() {
+  const snapshot = await getDashboardSnapshot();
+
+  return (
+    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
+      <header className="flex flex-col gap-3 border-b border-cyan-400/20 pb-6 sm:flex-row sm:items-end sm:justify-between">
+        <div>
+          <p className="hud-label">Private vault control room</p>
+          <h1 className="hud-display mt-2 text-3xl font-semibold text-[var(--hud-white)] sm:text-4xl">
+            PARAVOX Dashboard
+          </h1>
+        </div>
+        <Card eyebrow="Local time" className="sm:min-w-64">
+          <DashboardClock iso={snapshot.nowIso} timeZone={snapshot.timezone} />
+        </Card>
+      </header>
+
+      <section aria-labelledby="system-status-heading" className="flex flex-col gap-4">
+        <h2 id="system-status-heading" className="hud-label">System status</h2>
+        <DashboardStatus statuses={snapshot.statuses} />
+      </section>
+
+      <section aria-labelledby="vault-statistics-heading" className="flex flex-col gap-4">
+        <h2 id="vault-statistics-heading" className="hud-label">Vault statistics</h2>
+        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
+          {statisticLabels.map(([key, label]) => (
+            <StatisticCard key={key} label={label} value={snapshot.counts[key]} />
+          ))}
+          <StatisticCard label="Used storage" value={snapshot.storage.used} />
+          <StatisticCard label="Available storage" value={snapshot.storage.available} />
+        </div>
+      </section>
+
+      <section aria-labelledby="getting-started-heading" className="flex flex-col gap-4">
+        <h2 id="getting-started-heading" className="hud-label">Getting started</h2>
+        <DashboardEmptyStates />
+      </section>
+    </main>
+  );
+}
diff --git a/src/components/dashboard/dashboard-empty-states.tsx b/src/components/dashboard/dashboard-empty-states.tsx
new file mode 100644
index 0000000..02c1a34
--- /dev/null
+++ b/src/components/dashboard/dashboard-empty-states.tsx
@@ -0,0 +1,21 @@
+import { EmptyState } from "@/components/ui";
+
+const emptyStates = [
+  ["Create your first folder", "Folders will organize the items in your private vault."],
+  ["Add your first note", "Notes are not configured yet."],
+  ["Upload your first picture", "Picture storage is not configured yet."],
+  ["Create your first album", "Albums are not configured yet."],
+  ["Upload your first video", "Video storage is not configured yet."],
+  ["Save your first credential", "Credential storage is not configured yet."],
+  ["Add your first document", "Document storage is not configured yet."],
+] as const;
+
+export function DashboardEmptyStates() {
+  return (
+    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
+      {emptyStates.map(([title, description]) => (
+        <EmptyState key={title} title={title} description={description} />
+      ))}
+    </div>
+  );
+}
diff --git a/src/components/dashboard/index.ts b/src/components/dashboard/index.ts
new file mode 100644
index 0000000..bb9f82e
--- /dev/null
+++ b/src/components/dashboard/index.ts
@@ -0,0 +1,4 @@
+export { DashboardClock } from "./dashboard-clock";
+export { DashboardEmptyStates } from "./dashboard-empty-states";
+export { DashboardStatus } from "./dashboard-status";
+export { StatisticCard } from "./statistic-card";
diff --git a/tests/unit/dashboard-page.test.tsx b/tests/unit/dashboard-page.test.tsx
new file mode 100644
index 0000000..3940570
--- /dev/null
+++ b/tests/unit/dashboard-page.test.tsx
@@ -0,0 +1,76 @@
+import { render, screen } from "@testing-library/react";
+import { beforeEach, describe, expect, test, vi } from "vitest";
+
+const { getDashboardSnapshotMock } = vi.hoisted(() => ({
+  getDashboardSnapshotMock: vi.fn(),
+}));
+
+vi.mock("@/lib/dashboard/snapshot", () => ({
+  getDashboardSnapshot: getDashboardSnapshotMock,
+}));
+
+import DashboardPage from "@/app/(vault)/dashboard/page";
+import { isProtectedPath } from "@/lib/auth/proxy-guard";
+
+const snapshot = {
+  timezone: "Asia/Kolkata",
+  nowIso: "2026-12-03T12:00:00.000Z",
+  counts: {
+    folders: { state: "not-configured" as const },
+    pictures: { state: "not-configured" as const },
+    albums: { state: "not-configured" as const },
+    videos: { state: "not-configured" as const },
+    notes: { state: "not-configured" as const },
+    credentials: { state: "not-configured" as const },
+    documents: { state: "not-configured" as const },
+  },
+  storage: {
+    used: { state: "not-configured" as const },
+    available: { state: "not-configured" as const },
+  },
+  statuses: {
+    database: { state: "operational" as const, detail: "Database reachable" },
+    application: { state: "operational" as const, detail: "Application reachable" },
+    backup: { state: "not-configured" as const, detail: "Backup monitoring not configured" },
+    heartbeat: { state: "not-configured" as const, detail: "Heartbeat monitoring not configured" },
+  },
+};
+
+describe("dashboard page", () => {
+  beforeEach(() => {
+    vi.clearAllMocks();
+    getDashboardSnapshotMock.mockResolvedValue(snapshot);
+  });
+
+  test("consumes the server snapshot and renders the dashboard states", async () => {
+    render(await DashboardPage());
+
+    expect(getDashboardSnapshotMock).toHaveBeenCalledOnce();
+    expect(screen.getByRole("heading", { name: "PARAVOX Dashboard" })).toBeDefined();
+    for (const title of [
+      "Create your first folder",
+      "Add your first note",
+      "Upload your first picture",
+      "Create your first album",
+      "Upload your first video",
+      "Save your first credential",
+      "Add your first document",
+    ]) {
+      expect(screen.getByRole("heading", { name: title })).toBeDefined();
+    }
+  });
+
+  test("does not render fabricated sample content or unfinished destinations", async () => {
+    const { container } = render(await DashboardPage());
+    const text = container.textContent ?? "";
+
+    expect(text).not.toMatch(/sample|example|IMG_|DSC_|Untitled/i);
+    expect(container.querySelectorAll("a")).toHaveLength(0);
+    expect(container.querySelectorAll("button")).toHaveLength(0);
+  });
+
+  test("keeps the dashboard protected by the proxy decision", () => {
+    expect(isProtectedPath("/dashboard")).toBe(true);
+    expect(isProtectedPath("/dashboard/anything")).toBe(true);
+  });
+});
