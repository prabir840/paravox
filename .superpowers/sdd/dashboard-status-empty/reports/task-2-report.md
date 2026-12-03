# Task 2 report

Implemented the dashboard clock, status badge, statistic card, and dashboard status components using the Task 1 snapshot types and shared HUD `Card` primitive.

## Test

Command: `npm test -- tests/unit/dashboard-components.test.tsx`

Output: `Test Files 1 passed (1); Tests 4 passed (4)`.

## Commit

Commit hash: `bff2651aa96e1623c64872224f1f04e747802251`.

## Concerns

Initial review found a lint failure in the prop-sync effect and a hard-coded operational color. The fix removes the synchronous state-setting effect, uses HUD cyan tokens, and adds prop/timezone and interval-refresh assertions. `npm run lint` now passes.

## Review fix report

Commit hash: `08daac547799dcc80c25f538602a305f585d8ffe`.

The initial `npm run lint` failed in `dashboard-clock.tsx` on `react-hooks/set-state-in-effect` for synchronizing `iso` in an effect. The final redesign tracks the incoming prop separately from the displayed clock value and synchronizes changed props during render; the interval remains responsible only for minute refreshes and cleanup.

Verification:

- `npm test -- tests/unit/dashboard-components.test.tsx`: 6 tests passed.
- `npm run lint`: passed with no errors.

## Remaining review fix

Commit hash: `bd9737c6ea2f7ef14157b78c5e8b19a140409b37`.

Added a dedicated test that keeps the ISO instant unchanged, changes only the timezone, and verifies the formatted output changes.

Verification:

- `npm test -- tests/unit/dashboard-components.test.tsx`: 7 tests passed.
- `npm run lint`: passed with no errors.
