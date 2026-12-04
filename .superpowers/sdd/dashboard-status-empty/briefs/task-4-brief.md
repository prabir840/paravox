# Task 4 brief — responsive and reduced-motion dashboard verification

Read this first — it is the task requirements, with the exact values to use verbatim.

Create `tests/e2e/dashboard.spec.ts`. Modify `src/app/globals.css` only if a
focused layout or accessibility fix is required by a failing test. Do not add
new dashboard behavior or feature routes.

Add Playwright coverage for:

1. Anonymous navigation to `/dashboard` redirects to `/login`.
2. At viewport `1280x800`, the dashboard heading, status section, and empty
   state cards are visible.
3. At viewport `390x844`, the dashboard has no horizontal overflow, asserting
   `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.
4. With `page.emulateMedia({ reducedMotion: "reduce" })`, the dashboard remains
   usable and the required heading/empty states remain visible.

Run the focused browser suite with `npx playwright test
tests/e2e/dashboard.spec.ts --workers=1`. Then run the complete validation
commands exactly as listed in the plan:

```text
npm run typecheck
npm run lint
npm test
npm run build
npx playwright test --workers=1
```

Commit only the e2e test and any narrowly required CSS fix. Write the report to
`.superpowers/sdd/dashboard-status-empty/reports/task-4-report.md` with exact
commands/results and concerns. No `.env.local` access, no secrets, no sample
data, no unrelated files, and no subagents.
