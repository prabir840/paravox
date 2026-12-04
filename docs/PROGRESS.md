# PARAVOX progress

**Last updated:** 2026-12-04
**Current phase:** 4 — Universal folders
**Status:** In progress

## Completed

- T1.01–T1.06: repository, accounts, Next.js foundation, testing tooling, folder structure, and environment template.
- T1.07: server-only Zod environment validation with optional integration states.
- T1.08: server-only Supabase admin client and append-only migration setup.
- T1.09: GitHub Actions CI for typecheck, lint, unit tests, build, and audit.
- T1.10: this progress record.
- T1.11: private Vercel Blob upload, access denial, authenticated range read, and cleanup spike.
- T1.12: owner-provided Google OAuth client configuration is present locally.
- T1.13: Google Drive resumable upload using a refresh token, chunked transfer,
  metadata verification, and cleanup.
- T1.14: blank app deployed and verified at https://paravox.vercel.app/.
- T2.01: owner configured the two passwords and session secret locally.
- T2.02: authentication tables, constraints, indexes, and server-only RLS migration.
- T2.03: first password screen with server-side constant-time verification.
- T2.04: second password gate protected by a signed, short-lived step-one cookie.
- T2.05: database-backed sessions with hashed tokens, strict cookies, expiry,
  idle timeout, revocation, and logout.
- T2.06: password configuration fingerprint validation and bulk session revocation.
- T2.07: database-backed rolling-window rate limiting, advisory-lock serialization,
  progressive lockout, and fail-closed login checks.
- T2.08: authoritative `requireSession()` guard and early Next.js proxy redirects.
- T2.09: owner welcome photograph received and moved to non-public storage.
- T2.10: protected welcome screen, reduced-motion Access Granted animation, and
  authenticated no-store owner photo route.
- T2.11: authentication unit and cross-browser Playwright coverage.
- T3.01: HUD theme tokens, typography roles, focus treatment, and reduced-motion
  baseline applied to the existing app surfaces.
- T3.02: dependency-free shared HUD components for cards, buttons, dialogs,
  progress, toasts, and empty states, with focused accessibility tests.
- T3.03: responsive dashboard navigation for the nine planned vault sections;
  only the implemented dashboard destination is active, while future sections
  are clearly marked unavailable until their routes exist.
- T3.04: server-provided UTC timestamp formatted in the configured timezone,
  with operational application/database status and explicit unavailable backup
  and heartbeat states.
- T3.05: dashboard statistics remain explicitly "Not configured" because the
  feature tables do not exist yet; snapshot tests prevent fabricated zero or
  sample counts until those repositories are implemented.

- T3.06: dashboard presents all seven PRD empty states without fabricated
  content or nonfunctional actions. Focused dashboard page, component, and
  snapshot tests pass (17 tests).
- T4.01: append-only migration creates the singleton owner prerequisite,
  folder metadata, case-insensitive sibling-name uniqueness, same-owner parent
  references, RLS without public policies, and a serialized recursive cycle
  guard. Migration contract tests pass. The migration was not applied to a
  database because the Supabase CLI is unavailable in this environment.
- T4.02: protected root-folder listing, creation, rename, and description
  updates use Zod validation, same-origin mutation checks, session guards, and
  owner-scoped server repository queries. UI actions and safe error states are
  covered by focused tests. Live database verification awaits applying T4.01's
  migration to a development database.
## Verification

Verified on 2026-12-04:

T4.01-specific checks:

- `npm.cmd test -- tests/unit/folders-migration.test.ts`: passed (3 tests).
- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed.
- Full test suite, build, and Playwright were not rerun for this SQL-only task.
- The migration was not run against PostgreSQL; the Supabase CLI is unavailable.

T4.02-specific checks:

- Focused folder, dashboard-navigation, auth-guard, shared UI, and migration
  tests: 9 files, 33 tests passed.
- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed.
- Full test suite, build, and Playwright were not rerun for this task.
- Live database verification was not run; the migration has not been applied
  to a development database.

Earlier phase verification:

- `npm.cmd test`: 13 files and 39 tests passed.
- Focused dashboard tests: 3 files and 17 tests passed.
- `git diff --check`: passed.
- `npm.cmd run build`: failed because the environment could not fetch Geist fonts from Google Fonts.
- Full Playwright suite: did not complete successfully. Authenticated dashboard checks need server configuration that is missing locally.
- Anonymous dashboard redirect: passed in Chromium and WebKit; the Firefox run did not complete. Responsive and reduced-motion dashboard assertions remain unverified because they require a database-backed session.

No production data or secrets were used.
## Current phase

- T1.11 is complete. The result and delivery recommendation are documented in `docs/BLOB_SPIKE.md`.
- T1.12 is complete. The OAuth client variables are configured locally; their values are never logged.
- T1.13 is complete. The result and delivery recommendation are documented in `docs/DRIVE_SPIKE.md`.

Phase 2 is complete. T3.01 through T3.06 and T4.01–T4.02 are complete. The next
task is T4.03: nested folders, breadcrumbs, and paths. At the owner's direction, work
proceeded past T3.07 because browser verification was consuming excessive time
and resources. T3.07 remains incomplete and the Phase 3 gate is still open.
The production build previously could not fetch Google Fonts in this network
environment. T4.01's migration has not yet been exercised against a database;
the Supabase CLI is not installed here. `docs/DEPLOYMENT.md` and
`docs/RECOVERY.md` do not exist yet.
