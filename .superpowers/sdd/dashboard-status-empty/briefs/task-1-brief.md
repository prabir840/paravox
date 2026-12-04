# Task 1 brief — server dashboard snapshot boundary

Read this first — it is the task requirements, with the exact values to use verbatim.

Create `src/lib/dashboard/snapshot.ts` as a `server-only` module and
`tests/unit/dashboard-snapshot.test.ts`.

The module must export:

```ts
type DashboardValue = { state: "value"; value: number } | { state: "not-configured" };
type DashboardStatus = { state: "operational" | "not-configured"; detail: string };
type DashboardSnapshot = {
  timezone: string;
  nowIso: string;
  counts: Record<"folders" | "pictures" | "albums" | "videos" | "notes" | "credentials" | "documents", DashboardValue>;
  storage: { used: DashboardValue; available: DashboardValue };
  statuses: { database: DashboardStatus; application: DashboardStatus; backup: DashboardStatus; heartbeat: DashboardStatus };
};
export function getDashboardSnapshot(): Promise<DashboardSnapshot>;
```

Call `requireSession()` before assembling the result. Read the validated
timezone from the existing environment module. Keep the canonical timestamp as
`new Date().toISOString()`. Use `not-configured` for all content counts and
storage because their tables/providers do not exist yet. After the guarded
server request, database and application are operational; backup and heartbeat
are not configured. Do not return raw error text.

Write focused tests for the exact contract, Asia/Kolkata default, UTC ISO
timestamp, and absence of raw errors. Run `npm test --
tests/unit/dashboard-snapshot.test.ts` before reporting.

Report: write the implementation summary, commit hashes, test command/output,
and concerns to `.superpowers/sdd/dashboard-status-empty/reports/task-1-report.md`.

No subagents. Do not read or print `.env.local`. Do not edit unrelated files.
