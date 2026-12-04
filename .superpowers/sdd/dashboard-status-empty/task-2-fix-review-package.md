# Task 2 fix review package

## Diff

diff --git a/src/components/dashboard/dashboard-clock.tsx b/src/components/dashboard/dashboard-clock.tsx
index 8d0bcbc..8de2875 100644
--- a/src/components/dashboard/dashboard-clock.tsx
+++ b/src/components/dashboard/dashboard-clock.tsx
@@ -1,38 +1,43 @@
 "use client";
 
 import { useEffect, useState } from "react";
 
 type DashboardClockProps = {
   iso: string;
   timeZone: string;
 };
 
+type ClockState = {
+  propIso: string;
+  currentIso: string;
+};
+
 function formatTime(iso: string, timeZone: string) {
   return new Intl.DateTimeFormat("en-IN", {
     dateStyle: "medium",
     timeStyle: "short",
     timeZone,
   }).format(new Date(iso));
 }
 
 export function DashboardClock({ iso, timeZone }: DashboardClockProps) {
-  const [currentIso, setCurrentIso] = useState(iso);
+  const [clockState, setClockState] = useState<ClockState>({ propIso: iso, currentIso: iso });
+
+  if (clockState.propIso !== iso) {
+    setClockState({ propIso: iso, currentIso: iso });
+  }
 
   useEffect(() => {
     const interval = window.setInterval(() => {
-      setCurrentIso(new Date().toISOString());
+      setClockState((state) => ({ ...state, currentIso: new Date().toISOString() }));
     }, 60_000);
 
     return () => window.clearInterval(interval);
   }, []);
 
-  useEffect(() => {
-    setCurrentIso(iso);
-  }, [iso]);
-
   return (
-    <time dateTime={currentIso} aria-live="polite">
-      {formatTime(currentIso, timeZone)}
+    <time dateTime={clockState.currentIso} aria-live="polite">
+      {formatTime(clockState.currentIso, timeZone)}
     </time>
   );
 }
diff --git a/src/components/dashboard/status-badge.tsx b/src/components/dashboard/status-badge.tsx
index a3143ef..7f08186 100644
--- a/src/components/dashboard/status-badge.tsx
+++ b/src/components/dashboard/status-badge.tsx
@@ -3,19 +3,19 @@ import type { DashboardStatus } from "@/lib/dashboard/snapshot";
 type StatusBadgeProps = {
   status: DashboardStatus;
 };
 
 export function StatusBadge({ status }: StatusBadgeProps) {
   const isOperational = status.state === "operational";
 
   return (
     <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
       <span
-        className={isOperational ? "text-emerald-300" : "text-[var(--hud-orange)]"}
+        className={isOperational ? "text-[var(--hud-cyan-bright)]" : "text-[var(--hud-orange)]"}
       >
         <span aria-hidden="true">{isOperational ? "?" : "?"}</span>{" "}
         {isOperational ? "Operational" : "Not configured"}
       </span>
       <span className="text-[var(--hud-muted)]">{status.detail}</span>
     </div>
   );
 }
diff --git a/tests/unit/dashboard-components.test.tsx b/tests/unit/dashboard-components.test.tsx
index 16d321d..ae1f3ad 100644
--- a/tests/unit/dashboard-components.test.tsx
+++ b/tests/unit/dashboard-components.test.tsx
@@ -35,20 +35,43 @@ describe("dashboard components", () => {
 
   test("renders a semantic time with the supplied ISO date", () => {
     render(<DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="Asia/Kolkata" />);
 
     const time = screen.getByRole("time");
     expect(time.getAttribute("dateTime")).toBe("2026-12-03T12:00:00.000Z");
     expect(time.getAttribute("aria-live")).toBe("polite");
     expect(time.textContent).toContain("Dec");
   });
 
+  test("updates when the supplied ISO date or timezone changes", () => {
+    const { rerender } = render(
+      <DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="Asia/Kolkata" />,
+    );
+    const time = screen.getByRole("time");
+
+    rerender(<DashboardClock iso="2026-12-04T00:00:00.000Z" timeZone="UTC" />);
+
+    expect(time.getAttribute("dateTime")).toBe("2026-12-04T00:00:00.000Z");
+    expect(time.textContent).toContain("4 Dec");
+  });
+
+  test("refreshes the displayed time once per minute", () => {
+    vi.setSystemTime(new Date("2026-12-03T12:01:00.000Z"));
+    render(<DashboardClock iso="2026-12-03T12:00:00.000Z" timeZone="UTC" />);
+
+    act(() => {
+      vi.advanceTimersByTime(60_000);
+    });
+
+    expect(screen.getByRole("time").getAttribute("dateTime")).toBe("2026-12-03T12:02:00.000Z");
+  });
+
   test("exposes operational and unavailable status text", () => {
     render(<DashboardStatus statuses={statuses} />);
 
     expect(screen.getAllByText("Operational")).toHaveLength(2);
     expect(screen.getAllByText("Not configured")).toHaveLength(2);
     expect(screen.getByText("Database reachable")).toBeDefined();
     expect(screen.getByText("Backup monitoring not configured")).toBeDefined();
   });
 
   test("cleans up its minute interval on unmount", () => {
