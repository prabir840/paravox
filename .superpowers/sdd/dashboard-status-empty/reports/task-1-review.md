# Task 1 review

## Verdicts

### Spec compliance: PASS

The implementation satisfies the Task 1 brief and the stated global constraints. It is a `server-only` module, calls `requireSession()` before reading environment data or assembling the snapshot, uses the requested `DashboardSnapshot` shape, reads `TIMEZONE` through `getEnvironment()`, emits `new Date().toISOString()`, marks unavailable counts/storage as `not-configured`, reports the requested operational/not-configured statuses, and does not expose secrets or raw error text.

### Task quality: PASS WITH MINOR IMPROVEMENTS

The code is small, readable, and appropriately scoped. The focused tests cover the requested happy-path contract and pass. The test suite should be strengthened around the security boundary before this pattern is reused broadly, and the shared unavailable-value object should not be aliased across the returned DTO.

## Findings

### Critical

None.

### Important

1. **The focused tests do not prove the authentication-first boundary.** [`tests/unit/dashboard-snapshot.test.ts`](../../../../tests/unit/dashboard-snapshot.test.ts) verifies that `requireSession` is called on the successful path, but it never makes `requireSession` reject and asserts that `getEnvironment` is not read and no snapshot is assembled. That is the most security-sensitive global constraint for this boundary. Add a test that rejects the session guard, rejects or spies on `getEnvironment`, and expects the guard error to propagate without touching environment/data assembly.

This is a test-quality gap rather than an observed implementation failure: [`src/lib/dashboard/snapshot.ts`](../../../../src/lib/dashboard/snapshot.ts) currently places `await requireSession()` before `getEnvironment()`.

### Minor

1. **All unavailable fields share one mutable object instance.** [`src/lib/dashboard/snapshot.ts`](../../../../src/lib/dashboard/snapshot.ts) assigns the same `notConfigured` object to every count and storage field. The current consumer is read-only, so this does not violate the contract today, but a caller that mutates one DTO field could unexpectedly mutate the others. Use a small factory such as `const notConfigured = (): DashboardValue => ({ state: "not-configured" })` when constructing the snapshot.

2. **The timezone-default test mocks away the environment module.** [`tests/unit/dashboard-snapshot.test.ts`](../../../../tests/unit/dashboard-snapshot.test.ts) supplies `Asia/Kolkata` directly from its mocked `getEnvironment`, so it proves the snapshot forwards the value but does not prove the actual environment parser supplies the documented default. This is acceptable for the focused unit boundary, but an environment-parser test or a narrowly scoped integration test would make the default claim auditable.

3. **Test isolation is implicit.** The session mock is not reset between tests, and the first test's `toHaveBeenCalledOnce()` relies on test order and the initial empty mock state. The suite is deterministic as written, but `beforeEach(() => vi.clearAllMocks())` plus per-test assertions would make it safer to extend.

## Evidence checked

- Task brief: `.superpowers/sdd/dashboard-status-empty/briefs/task-1-brief.md`
- Implementation report: `.superpowers/sdd/dashboard-status-empty/reports/task-1-report.md`
- Review package and supplied diff: `.superpowers/sdd/dashboard-status-empty/task-1-review-package.md`
- Global plan/spec context: `IMPLEMENTATION_PLAN.md`, `TASKS.md`, and `docs/superpowers/specs/2026-12-03-dashboard-status-empty-design.md`
- Implementation commit: `73b88e30756ea489a87624a8a6bd260aa56b9a72`

## Verification

- `npm test -- tests/unit/dashboard-snapshot.test.ts` — passed; 1 file and 4 tests passed.
- `npm run typecheck` — passed; Next route types generated and TypeScript completed without errors.
- Full lint, full test suite, E2E suite, and production build were not run as part of this focused Task 1 review.

## Recommendation

Accept Task 1 for spec compliance. Before treating this boundary as a reusable security pattern, add the rejected-session/order test. The shared-object and test-isolation items are non-blocking cleanup.
