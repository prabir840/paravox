# Dashboard status and empty-state design

## Scope

This slice covers T3.04–T3.07 and adds the minimum protected dashboard host
needed to display the results. T3.03 remains separately tracked; this work does
not implement the full nine-section navigation system.

## Dashboard surface

`/dashboard` is a protected App Router page. It uses the existing `requireSession`
server guard and renders a responsive HUD layout. The page contains a header,
date/time status panel, operational status cards, real-data statistic cards, and
empty-state cards. No sample records are created.

## Data and unavailable states

The dashboard separates known zero values from unavailable integrations:

- Counts backed by existing tables are queried through server-only code and show
  their actual count, including zero.
- Tables not created yet return `Not configured`, rather than fabricated values.
- Database and application status are reported from the current server request.
- Backup and heartbeat status return `Not configured` until their persistence
  and monitoring tasks exist.
- Empty-state actions are links only when the destination is implemented. No
  button is rendered for unfinished destinations.

## Date, time, and interaction

The server renders the current date and time in `TIMEZONE` (defaulting to the
validated configured value). A small client clock refreshes the displayed time
without animation and pauses its interval on unmount. The time is also exposed
as a semantic `<time>` element. Reduced-motion preferences disable transitions
and decorative effects through the existing global baseline.

## Responsive and accessibility behavior

The layout uses CSS grid with one column on narrow screens, two columns at
tablet widths, and a wider status/statistics arrangement on desktop. Cards keep
readable text and touch targets at every width. Focus-visible styles come from
the T3.01 HUD system. Tests cover anonymous redirect protection, headings,
status labels, empty-state content, and narrow viewport rendering.

## Files and tests

- `src/app/(vault)/dashboard/page.tsx`: protected server page.
- `src/components/dashboard/`: dashboard data view, clock, status, and empty
  state composition.
- `src/lib/dashboard/`: server-only data/status query boundary.
- `tests/unit/dashboard.test.tsx`: rendering and state contracts.
- `tests/e2e/dashboard.spec.ts`: protected route and responsive smoke checks.

No database migration or external service is introduced by this slice.
