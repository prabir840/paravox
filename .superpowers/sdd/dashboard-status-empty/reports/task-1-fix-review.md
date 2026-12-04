# Task 1 fix re-review

## Verdict

All three prior findings are **ADDRESSED**. No new breakage was observed in the scoped verification.

## Findings

1. **Authentication-first rejection test — ADDRESSED**

   `tests/unit/dashboard-snapshot.test.ts` now makes `requireSession()` reject, asserts that the same error propagates, and verifies `getEnvironment()` is not called. The implementation already awaits `requireSession()` before environment access, and the test now protects that ordering.

2. **Shared unavailable object aliasing — ADDRESSED**

   `src/lib/dashboard/snapshot.ts` now uses a `notConfigured()` factory. Each count and storage field receives a distinct `{ state: "not-configured" }` object rather than sharing one mutable object instance.

3. **Mock isolation — ADDRESSED**

   `tests/unit/dashboard-snapshot.test.ts` now runs `vi.clearAllMocks()` in `beforeEach` and restores the environment mock return value before every test. The rejection configured by the authentication-order test is one-shot, so it does not contaminate later tests.

## Verification

- `npm test -- tests/unit/dashboard-snapshot.test.ts` — passed; 1 test file and 5 tests passed.
- `git diff --check` — no whitespace errors reported. Existing unrelated working-tree changes produced only line-ending warnings.

Full typecheck, lint, build, E2E, and the complete test suite were not run because this was a scoped fix re-review.

## New breakage

None observed in the reviewed implementation or focused test suite.
