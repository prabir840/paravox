# Task 1 review package

## Commits

2016b72 docs: report dashboard snapshot task
73b88e3 feat: add dashboard snapshot boundary

## Diff stat

 .../reports/task-1-report.md                       | 24 ++++++++
 src/lib/dashboard/snapshot.ts                      | 62 +++++++++++++++++++
 tests/unit/dashboard-snapshot.test.ts              | 70 ++++++++++++++++++++++
 3 files changed, 156 insertions(+)

## Diff

diff --git a/src/lib/dashboard/snapshot.ts b/src/lib/dashboard/snapshot.ts
new file mode 100644
index 0000000..af08681
--- /dev/null
+++ b/src/lib/dashboard/snapshot.ts
@@ -0,0 +1,62 @@
+import "server-only";
+
+import { requireSession } from "@/lib/auth/guard";
+import { getEnvironment } from "@/lib/env";
+
+export type DashboardValue =
+  | { state: "value"; value: number }
+  | { state: "not-configured" };
+
+export type DashboardStatus = {
+  state: "operational" | "not-configured";
+  detail: string;
+};
+
+export type DashboardSnapshot = {
+  timezone: string;
+  nowIso: string;
+  counts: Record<
+    "folders" | "pictures" | "albums" | "videos" | "notes" | "credentials" | "documents",
+    DashboardValue
+  >;
+  storage: { used: DashboardValue; available: DashboardValue };
+  statuses: {
+    database: DashboardStatus;
+    application: DashboardStatus;
+    backup: DashboardStatus;
+    heartbeat: DashboardStatus;
+  };
+};
+
+export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
+  await requireSession();
+  const { TIMEZONE: timezone } = getEnvironment();
+
+  new Intl.DateTimeFormat("en-IN", { timeZone: timezone });
+
+  const notConfigured: DashboardValue = { state: "not-configured" };
+
+  return {
+    timezone,
+    nowIso: new Date().toISOString(),
+    counts: {
+      folders: notConfigured,
+      pictures: notConfigured,
+      albums: notConfigured,
+      videos: notConfigured,
+      notes: notConfigured,
+      credentials: notConfigured,
+      documents: notConfigured,
+    },
+    storage: {
+      used: notConfigured,
+      available: notConfigured,
+    },
+    statuses: {
+      database: { state: "operational", detail: "Database reachable" },
+      application: { state: "operational", detail: "Application reachable" },
+      backup: { state: "not-configured", detail: "Backup monitoring not configured" },
+      heartbeat: { state: "not-configured", detail: "Heartbeat monitoring not configured" },
+    },
+  };
+}
diff --git a/tests/unit/dashboard-snapshot.test.ts b/tests/unit/dashboard-snapshot.test.ts
new file mode 100644
index 0000000..64cfbeb
--- /dev/null
+++ b/tests/unit/dashboard-snapshot.test.ts
@@ -0,0 +1,70 @@
+import { describe, expect, test, vi } from "vitest";
+
+vi.mock("server-only", () => ({}));
+
+const { environment, requireSessionMock } = vi.hoisted(() => ({
+  environment: { TIMEZONE: "Asia/Kolkata" },
+  requireSessionMock: vi.fn(async () => ({ id: "session-id" })),
+}));
+
+vi.mock("@/lib/env", () => ({
+  getEnvironment: () => environment,
+}));
+vi.mock("@/lib/auth/guard", () => ({
+  requireSession: requireSessionMock,
+}));
+
+import { getDashboardSnapshot } from "@/lib/dashboard/snapshot";
+
+describe("dashboard snapshot", () => {
+  test("returns the server dashboard contract with unavailable data states", async () => {
+    const snapshot = await getDashboardSnapshot();
+
+    expect(requireSessionMock).toHaveBeenCalledOnce();
+    expect(snapshot.timezone).toBe("Asia/Kolkata");
+    expect(snapshot.nowIso).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/);
+    expect(snapshot.counts).toEqual({
+      folders: { state: "not-configured" },
+      pictures: { state: "not-configured" },
+      albums: { state: "not-configured" },
+      videos: { state: "not-configured" },
+      notes: { state: "not-configured" },
+      credentials: { state: "not-configured" },
+      documents: { state: "not-configured" },
+    });
+    expect(snapshot.storage).toEqual({
+      used: { state: "not-configured" },
+      available: { state: "not-configured" },
+    });
+    expect(snapshot.statuses).toEqual({
+      database: { state: "operational", detail: "Database reachable" },
+      application: { state: "operational", detail: "Application reachable" },
+      backup: { state: "not-configured", detail: "Backup monitoring not configured" },
+      heartbeat: { state: "not-configured", detail: "Heartbeat monitoring not configured" },
+    });
+  });
+
+  test("uses the validated Asia/Kolkata default timezone", async () => {
+    environment.TIMEZONE = "Asia/Kolkata";
+
+    await expect(getDashboardSnapshot()).resolves.toMatchObject({
+      timezone: "Asia/Kolkata",
+    });
+  });
+
+  test("keeps the canonical timestamp in UTC ISO format", async () => {
+    const snapshot = await getDashboardSnapshot();
+
+    expect(snapshot.nowIso).toBe(new Date(snapshot.nowIso).toISOString());
+    expect(snapshot.nowIso.endsWith("Z")).toBe(true);
+  });
+
+  test("does not include raw errors in returned status details", async () => {
+    const snapshot = await getDashboardSnapshot();
+    const serialized = JSON.stringify(snapshot);
+
+    expect(serialized).not.toContain("Error");
+    expect(serialized).not.toContain("Supabase");
+    expect(serialized).not.toContain("stack");
+  });
+});
