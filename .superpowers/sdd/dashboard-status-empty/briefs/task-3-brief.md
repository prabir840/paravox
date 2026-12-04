# Task 3 brief — protected dashboard and empty states

Read this first — it is the task requirements, with the exact values to use verbatim.

Create:

- `src/app/(vault)/dashboard/page.tsx`
- `src/components/dashboard/dashboard-empty-states.tsx`
- `src/components/dashboard/index.ts`
- `tests/unit/dashboard-page.test.tsx`

Modify `src/lib/auth/proxy-guard.ts` to include `/dashboard` in the protected
route roots. Do not implement the full nine-section navigation; T3.03 remains
separately tracked.

The page must call `getDashboardSnapshot()` from the server and compose:

- A heading named `PARAVOX Dashboard`.
- The Task 2 date/time clock.
- The Task 2 status grid.
- Statistic cards for folders, pictures, albums, videos, notes, credentials,
  documents, used storage, and available storage.
- Seven PRD empty-state cards titled: `Create your first folder`, `Add your
  first note`, `Upload your first picture`, `Create your first album`, `Upload
  your first video`, `Save your first credential`, and `Add your first
  document`.

Empty cards may contain explanatory text, but must not render fake links,
disabled dead buttons, sample names, or sample records. The only real existing
destination is `/login`; do not add action links for unfinished feature routes.
Use the T3.01 HUD tokens, T3.02 Card/EmptyState primitives, and responsive CSS
grid classes. Keep the page server-rendered and do not call Supabase from the
browser.

Tests must assert the page heading, all seven empty-state titles, no sample
content, the proxy protection decision, and that the page consumes a mocked
snapshot. Run `npm test -- tests/unit/dashboard-page.test.tsx`.

Run a focused typecheck if needed. Commit only Task 3 source/test files and
the required report at
`.superpowers/sdd/dashboard-status-empty/reports/task-3-report.md`.
The report must include commit hash, focused test output, and concerns.

Global constraints: protected server route, no secrets/raw errors/sample data,
no Supabase browser access, no unrelated files, no subagents.
