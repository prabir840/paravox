# Task 1 fix review package

## Diff

diff --git a/src/lib/dashboard/snapshot.ts b/src/lib/dashboard/snapshot.ts
index af08681..9e4a9cd 100644
--- a/src/lib/dashboard/snapshot.ts
+++ b/src/lib/dashboard/snapshot.ts
@@ -27,36 +27,36 @@ export type DashboardSnapshot = {
     heartbeat: DashboardStatus;
   };
 };
 
 export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
   await requireSession();
   const { TIMEZONE: timezone } = getEnvironment();
 
   new Intl.DateTimeFormat("en-IN", { timeZone: timezone });
 
-  const notConfigured: DashboardValue = { state: "not-configured" };
+  const notConfigured = (): DashboardValue => ({ state: "not-configured" });
 
   return {
     timezone,
     nowIso: new Date().toISOString(),
     counts: {
-      folders: notConfigured,
-      pictures: notConfigured,
-      albums: notConfigured,
-      videos: notConfigured,
-      notes: notConfigured,
-      credentials: notConfigured,
-      documents: notConfigured,
+      folders: notConfigured(),
+      pictures: notConfigured(),
+      albums: notConfigured(),
+      videos: notConfigured(),
+      notes: notConfigured(),
+      credentials: notConfigured(),
+      documents: notConfigured(),
     },
     storage: {
-      used: notConfigured,
-      available: notConfigured,
+      used: notConfigured(),
+      available: notConfigured(),
     },
     statuses: {
       database: { state: "operational", detail: "Database reachable" },
       application: { state: "operational", detail: "Application reachable" },
       backup: { state: "not-configured", detail: "Backup monitoring not configured" },
       heartbeat: { state: "not-configured", detail: "Heartbeat monitoring not configured" },
     },
   };
 }
diff --git a/tests/unit/dashboard-snapshot.test.ts b/tests/unit/dashboard-snapshot.test.ts
index 64cfbeb..bc64bc4 100644
--- a/tests/unit/dashboard-snapshot.test.ts
+++ b/tests/unit/dashboard-snapshot.test.ts
@@ -1,29 +1,35 @@
-import { describe, expect, test, vi } from "vitest";
+import { beforeEach, describe, expect, test, vi } from "vitest";
 
 vi.mock("server-only", () => ({}));
 
-const { environment, requireSessionMock } = vi.hoisted(() => ({
+const { environment, getEnvironmentMock, requireSessionMock } = vi.hoisted(() => ({
   environment: { TIMEZONE: "Asia/Kolkata" },
+  getEnvironmentMock: vi.fn(() => ({ TIMEZONE: "Asia/Kolkata" })),
   requireSessionMock: vi.fn(async () => ({ id: "session-id" })),
 }));
 
 vi.mock("@/lib/env", () => ({
-  getEnvironment: () => environment,
+  getEnvironment: getEnvironmentMock,
 }));
 vi.mock("@/lib/auth/guard", () => ({
   requireSession: requireSessionMock,
 }));
 
 import { getDashboardSnapshot } from "@/lib/dashboard/snapshot";
 
 describe("dashboard snapshot", () => {
+  beforeEach(() => {
+    vi.clearAllMocks();
+    getEnvironmentMock.mockReturnValue(environment);
+  });
+
   test("returns the server dashboard contract with unavailable data states", async () => {
     const snapshot = await getDashboardSnapshot();
 
     expect(requireSessionMock).toHaveBeenCalledOnce();
     expect(snapshot.timezone).toBe("Asia/Kolkata");
     expect(snapshot.nowIso).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/);
     expect(snapshot.counts).toEqual({
       folders: { state: "not-configured" },
       pictures: { state: "not-configured" },
       albums: { state: "not-configured" },
@@ -45,20 +51,28 @@ describe("dashboard snapshot", () => {
   });
 
   test("uses the validated Asia/Kolkata default timezone", async () => {
     environment.TIMEZONE = "Asia/Kolkata";
 
     await expect(getDashboardSnapshot()).resolves.toMatchObject({
       timezone: "Asia/Kolkata",
     });
   });
 
+  test("propagates guard errors before accessing the environment", async () => {
+    const guardError = new Error("Authentication required");
+    requireSessionMock.mockRejectedValueOnce(guardError);
+
+    await expect(getDashboardSnapshot()).rejects.toBe(guardError);
+    expect(getEnvironmentMock).not.toHaveBeenCalled();
+  });
+
   test("keeps the canonical timestamp in UTC ISO format", async () => {
     const snapshot = await getDashboardSnapshot();
 
     expect(snapshot.nowIso).toBe(new Date(snapshot.nowIso).toISOString());
     expect(snapshot.nowIso.endsWith("Z")).toBe(true);
   });
 
   test("does not include raw errors in returned status details", async () => {
     const snapshot = await getDashboardSnapshot();
     const serialized = JSON.stringify(snapshot);
