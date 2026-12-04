# Task 2 review

## Spec-compliance verdict: FAIL

The requested components and prop shapes are present, the snapshot types are
consumed from `src/lib/dashboard/snapshot.ts`, and the `Card` primitive is
reused. The clock renders a semantic `time` element, uses
`Intl.DateTimeFormat` with the supplied timezone, schedules a one-minute
client-side interval with cleanup, and does not poll the server. Status state
is visible as text, and no secrets, raw errors, or browser Supabase access were
introduced.

### Important

- `src/components/dashboard/status-badge.tsx:13` uses the hard-coded Tailwind
  color `text-emerald-300` for operational state. The brief requires T3.01 HUD
  tokens; the unavailable and detail styles use HUD variables, but the
  operational style does not. This is a direct reuse/compliance gap.

### Minor

- The focused test verifies the semantic element and `dateTime`, but does not
  verify that changing the supplied timezone changes the formatted output. It
  also does not assert the interval callback updates the displayed time; it
  only verifies cleanup on unmount.

## Task-quality verdict: FAIL

The focused command reported in the task report passes:

`npm test -- tests/unit/dashboard-components.test.tsx`

Result: 1 test file passed, 4 tests passed.

Typecheck also passes. However, linting fails, so the task is not cleanly
deliverable under the repository workflow.

### Important

- `npm run lint` fails at
  `src/components/dashboard/dashboard-clock.tsx:30` with
  `react-hooks/set-state-in-effect`: the `[iso]` effect synchronously calls
  `setCurrentIso(iso)`. The implementation should avoid this cascading-render
  pattern while preserving prop updates, then rerun lint and the focused
  tests.

### Minor

- The report says “None known” under concerns but omits the lint result. The
  report should disclose the failed quality check and the incomplete behavior
  assertions noted above.

