# Task 2 brief — dashboard status and clock components

Read this first — it is the task requirements, with the exact values to use verbatim.

Create these files:

- `src/components/dashboard/dashboard-clock.tsx`
- `src/components/dashboard/status-badge.tsx`
- `src/components/dashboard/statistic-card.tsx`
- `src/components/dashboard/dashboard-status.tsx`
- `tests/unit/dashboard-components.test.tsx`

Consume the types from `src/lib/dashboard/snapshot.ts`:

```ts
DashboardValue = { state: "value"; value: number } | { state: "not-configured" };
DashboardStatus = { state: "operational" | "not-configured"; detail: string };
DashboardSnapshot["statuses"];
```

Export these exact component interfaces:

```ts
DashboardClock({ iso, timeZone }: { iso: string; timeZone: string });
StatusBadge({ status }: { status: DashboardStatus });
StatisticCard({ label, value }: { label: string; value: DashboardValue });
DashboardStatus({ statuses }: { statuses: DashboardSnapshot["statuses"] });
```

`DashboardClock` must render a semantic `<time dateTime="...">`, format with
`Intl.DateTimeFormat` using the supplied timezone, and refresh once per minute
with a cleaned-up `useEffect` interval. It must not animate or poll the server.
Use `aria-live="polite"` for the displayed time only.

Use the T3.02 `Card` primitive and T3.01 HUD tokens. `StatisticCard` renders a
number for `{ state: "value" }` and `Not configured` for `{ state:
"not-configured" }`. Status text must communicate state without relying on
color alone. Keep the components presentational and dependency-free.

Tests must cover numeric and unavailable values, semantic time/dateTime,
operational and unavailable status text, and interval cleanup-safe rendering.
Run `npm test -- tests/unit/dashboard-components.test.tsx`.

Global constraints: no secrets, no raw errors, no sample data, no Supabase
browser access, no unrelated files, no subagents. Commit the task and write
the report to
`.superpowers/sdd/dashboard-status-empty/reports/task-2-report.md` with the
commit hash, test command/output, and concerns.
