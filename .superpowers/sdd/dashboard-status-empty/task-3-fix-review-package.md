# Task 3 fix review package

## Diff

diff --git a/tests/unit/dashboard-page.test.tsx b/tests/unit/dashboard-page.test.tsx
index 3940570..eca4625 100644
--- a/tests/unit/dashboard-page.test.tsx
+++ b/tests/unit/dashboard-page.test.tsx
@@ -1,22 +1,24 @@
 import { render, screen } from "@testing-library/react";
+import { NextRequest } from "next/server";
 import { beforeEach, describe, expect, test, vi } from "vitest";
 
 const { getDashboardSnapshotMock } = vi.hoisted(() => ({
   getDashboardSnapshotMock: vi.fn(),
 }));
 
 vi.mock("@/lib/dashboard/snapshot", () => ({
   getDashboardSnapshot: getDashboardSnapshotMock,
 }));
 
 import DashboardPage from "@/app/(vault)/dashboard/page";
+import { proxy } from "@/proxy";
 import { isProtectedPath } from "@/lib/auth/proxy-guard";
 
 const snapshot = {
   timezone: "Asia/Kolkata",
   nowIso: "2026-12-03T12:00:00.000Z",
   counts: {
     folders: { state: "not-configured" as const },
     pictures: { state: "not-configured" as const },
     albums: { state: "not-configured" as const },
     videos: { state: "not-configured" as const },
@@ -66,11 +68,18 @@ describe("dashboard page", () => {
 
     expect(text).not.toMatch(/sample|example|IMG_|DSC_|Untitled/i);
     expect(container.querySelectorAll("a")).toHaveLength(0);
     expect(container.querySelectorAll("button")).toHaveLength(0);
   });
 
   test("keeps the dashboard protected by the proxy decision", () => {
     expect(isProtectedPath("/dashboard")).toBe(true);
     expect(isProtectedPath("/dashboard/anything")).toBe(true);
   });
+
+  test("redirects an anonymous dashboard request to login", () => {
+    const response = proxy(new NextRequest("http://localhost/dashboard"));
+
+    expect(response.status).toBe(307);
+    expect(new URL(response.headers.get("location") ?? "").pathname).toBe("/login");
+  });
 });
