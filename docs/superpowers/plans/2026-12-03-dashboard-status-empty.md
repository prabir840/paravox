# Dashboard status and empty states Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a protected, responsive empty dashboard with timezone-aware date/time, honest system status, real-versus-unavailable statistics, and accessible empty states.

**Architecture:** A server-only dashboard snapshot service will assemble the current session, configured timezone, application/database status, and known data availability without inventing records. A server dashboard page will compose small client/server UI components using the existing T3.01 tokens and T3.02 primitives. The first version will expose only destinations that already exist, so unfinished features have no dead controls.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS 4, existing server-only Supabase client, Vitest, Testing Library, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-03-dashboard-status-empty-design.md`

## Global Constraints

- Every protected route calls `requireSession()`; `src/proxy.ts` is only an early redirect.
- The browser never talks directly to Supabase.
- No sample records, fabricated statistics, secrets, private URLs, or raw errors are displayed.
- Values that cannot be sourced from an existing table or integration display `Not configured`.
- No database migration or external service is introduced in this slice.
- Keep focus-visible behavior, sufficient contrast, responsive touch targets, and reduced-motion support.

---

### Task 1: Define the server dashboard snapshot boundary

**Files:**
- Create: `src/lib/dashboard/snapshot.ts`
- Test: `tests/unit/dashboard-snapshot.test.ts`

**Interfaces:**
- Produces `DashboardValue = { state: "value"; value: number } | { state: "not-configured" }`.
- Produces `DashboardStatus = { state: "operational" | "not-configured"; detail: string }`.
- Produces `DashboardSnapshot` with `timezone`, `nowIso`, `counts`, `storage`, and `statuses`.
- Exports `getDashboardSnapshot(): Promise<DashboardSnapshot>`.

- [ ] **Step 1: Write the failing snapshot contract tests**

Add tests that mock the environment/session boundary and assert:

```ts
const snapshot = await getDashboardSnapshot();
expect(snapshot.nowIso).toMatch(/Z$/);
expect(snapshot.timezone).toBe("Asia/Kolkata");
expect(snapshot.counts.folders).toEqual({ state: "not-configured" });
expect(snapshot.statuses.application.state).toBe("operational");
expect(snapshot.statuses.backup.state).toBe("not-configured");
```

Also assert that a missing optional timezone uses the validated default and that no exception text is included in the returned snapshot.

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `npm test -- tests/unit/dashboard-snapshot.test.ts`

Expected: FAIL because `src/lib/dashboard/snapshot.ts` does not exist.

- [ ] **Step 3: Implement the server-only snapshot service**

Mark the module `server-only`. Call `requireSession()` before assembling the result. Read the validated timezone from `env`; use `new Intl.DateTimeFormat("en-IN", { timeZone })` only for validation/formatting inputs and keep the canonical timestamp as `new Date().toISOString()`. Represent folders, pictures, albums, videos, notes, credentials, and documents as `not-configured` because their tables do not exist yet. Report application and database status as operational after the guarded server request; report storage, backup, and heartbeat as `not-configured` until their providers/tables exist. Never return raw Supabase or environment errors.

- [ ] **Step 4: Run the focused test and verify it passes**

Run: `npm test -- tests/unit/dashboard-snapshot.test.ts`

Expected: PASS.

### Task 2: Add dashboard status and clock components

**Files:**
- Create: `src/components/dashboard/dashboard-clock.tsx`
- Create: `src/components/dashboard/status-badge.tsx`
- Create: `src/components/dashboard/statistic-card.tsx`
- Create: `src/components/dashboard/dashboard-status.tsx`
- Test: `tests/unit/dashboard-components.test.tsx`

**Interfaces:**
- `DashboardClock({ iso, timeZone }: { iso: string; timeZone: string })` renders a semantic `<time>` and refreshes once per minute without animation.
- `StatusBadge({ status }: { status: DashboardStatus })` renders an accessible operational or unavailable label.
- `StatisticCard({ label, value }: { label: string; value: DashboardValue })` renders numeric values or `Not configured`.
- `DashboardStatus({ statuses }: { statuses: DashboardSnapshot["statuses"] })` renders the four status cards.

- [ ] **Step 1: Write component tests**

Test that a configured count renders its number, an unavailable count renders `Not configured`, the clock renders `<time dateTime="...">`, and operational/unavailable statuses expose their state as visible text.

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `npm test -- tests/unit/dashboard-components.test.tsx`

Expected: FAIL because the components do not exist.

- [ ] **Step 3: Implement the components**

Use the T3.02 `Card` primitive and the T3.01 HUD tokens. Keep the clock interval in a `useEffect` with cleanup; format values with `Intl.DateTimeFormat` using the supplied timezone. Do not add animated counters or polling. Use `aria-live="polite"` only for the displayed time, and use text plus color for status so color is never the only signal.

- [ ] **Step 4: Run the focused test and verify it passes**

Run: `npm test -- tests/unit/dashboard-components.test.tsx`

Expected: PASS.

### Task 3: Compose the protected dashboard and empty states

**Files:**
- Create: `src/app/(vault)/dashboard/page.tsx`
- Create: `src/components/dashboard/dashboard-empty-states.tsx`
- Create: `src/components/dashboard/index.ts`
- Modify: `src/lib/auth/proxy-guard.ts`
- Test: `tests/unit/dashboard-page.test.tsx`

**Interfaces:**
- `DashboardEmptyStates` accepts no data and renders the seven PRD empty-state cards.
- The page calls `getDashboardSnapshot()` and renders a server-composed dashboard.

- [ ] **Step 1: Write page and empty-state tests**

Assert that the page calls the snapshot boundary, renders the `PARAVOX Dashboard` heading, includes all seven empty-state titles, contains no sample file/folder names, and renders only the existing `/login` destination as a real link. Assert that the proxy treats `/dashboard` as protected.

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `npm test -- tests/unit/dashboard-page.test.tsx`

Expected: FAIL because the route and components do not exist.

- [ ] **Step 3: Implement the protected page**

Call `requireSession()` through `getDashboardSnapshot()` on the server. Add `/dashboard` to the protected route roots in `src/lib/auth/proxy-guard.ts`. Compose a responsive header with the dashboard title and clock, a status grid, a statistics grid, and a seven-card empty-state grid. Each unavailable creation action is descriptive text only; do not render fake links or disabled buttons. Do not add full nine-section navigation, which remains T3.03.

- [ ] **Step 4: Run the focused test and verify it passes**

Run: `npm test -- tests/unit/dashboard-page.test.tsx`

Expected: PASS.

### Task 4: Verify responsive, reduced-motion, and protected behavior

**Files:**
- Create: `tests/e2e/dashboard.spec.ts`
- Modify: `src/app/globals.css` only if a focused accessibility/layout fix is required.

**Interfaces:**
- Browser coverage verifies anonymous protection and the dashboard at desktop and narrow mobile viewports.

- [ ] **Step 1: Write the browser tests**

Add tests that anonymously navigate to `/dashboard` and expect `/login`; at 1280×800 verify the dashboard heading, status section, and empty-state cards; at 390×844 verify no horizontal overflow using `document.documentElement.scrollWidth <= document.documentElement.clientWidth`; and emulate reduced motion while asserting the page remains usable.

- [ ] **Step 2: Run the focused browser tests and verify the expected baseline**

Run: `npx playwright test tests/e2e/dashboard.spec.ts --workers=1`

Expected: the new tests pass after Tasks 1–3; any layout assertion failure identifies a concrete CSS fix.

- [ ] **Step 3: Run the complete validation suite**

Run: `npm run typecheck; npm run lint; npm test; npm run build; npx playwright test --workers=1`

Expected: all commands exit 0.

### Task 5: Record completion and advance the tracker

**Files:**
- Modify: `TASKS.md`
- Modify: `docs/PROGRESS.md`

- [ ] **Step 1: Mark only verified tasks complete**

Mark T3.04, T3.05, T3.06, and T3.07 `[x]`. Leave T3.03 unchanged unless its full nine-section navigation was separately implemented. Set the next task to T3.03.

- [ ] **Step 2: Record evidence**

Add the dashboard route, real/unavailable state behavior, responsive coverage, and exact passing commands to `docs/PROGRESS.md`.

- [ ] **Step 3: Confirm the final diff**

Run: `git status --short; git diff --check`

Expected: only the planned dashboard files, tests, spec/plan documentation, and tracker updates are present; no environment files or generated secrets are changed.
