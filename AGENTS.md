# AGENTS.md: PARAVOX

Rules for AI coding agents working in this repository.

## Project

PARAVOX is a private, **single-owner** cloud vault for pictures, albums, videos, documents, notes, website credentials and folders, with monitoring, AI analysis, email reports and backups. It is not a multi-user or public sharing platform.

## Read first

2. `IMPLEMENTATION_PLAN.md`: how and in what order.
3. `TASKS.md`: current phase and task. `docs/PROGRESS.md` is created in task T1.10; until then, use `TASKS.md` for current status.

The PRD defines requirements. The plan records deliberate changes to the PRD's technical suggestions. If you find any other conflict, stop and ask the owner.

## Stack

Next.js 16 (App Router), TypeScript strict, Tailwind CSS, Supabase PostgreSQL, Vercel Blob, Google Drive API, Resend, Gemini and Grok, deployed on Vercel.

## Commands

Set these up in Phase 1 and keep this list accurate.

```bash
npm run dev
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
```

## Workflow

For every phase:

1. Inspect the existing code.
2. State what will change, which files, and why.
3. Implement only the current phase.
4. Add tests, run them, fix failures.
5. Run typecheck, lint, tests and build.
6. Check that earlier features still work.
7. Update `docs/PROGRESS.md` once task T1.10 creates it, and update any affected docs.
8. Mark the phase done only when every "Done when" item in the plan passes.

Report honestly. If something was not run or tested, say so. A finished screen is not a finished feature.

## Ask the owner before

- Deleting or rewriting existing data, or running a destructive migration.
- Changing production infrastructure, environment variables or deployments.
- Adding a paid service or a significant dependency.
- Large rewrites of working code.
- Departing from the PRD or the plan.

## Never

- Hardcode passwords, keys or tokens, or provide fallback passwords.
- Store `FIRST_PASSWORD` or `SECOND_PASSWORD` in the database, or add UI to change them.
- Put a secret in a `NEXT_PUBLIC_` variable, client component, log, error message or commit.
- Read, print or commit `.env.local`.
- Log passwords, tokens, private file URLs or decrypted credentials.
- Send vault content, names, file names, URLs, raw errors or keys to an AI provider.
- Execute or render uploaded HTML, scripts or code in the app origin.
- Make anything public without explicit owner confirmation.
- Fabricate statistics. Show "Not available" or "Not configured".
- Add sample data or sample folders.
- Add buttons that do nothing.
- Disable a test, type check or security check to get a build to pass.

## Architecture rules

- Flow: route or server action → validation (`zod`) → service → repository or provider.
- Server-only modules import `server-only`.
- The browser never talks to Supabase directly. No Supabase Auth.
- Every protected route and server action calls `requireSession()`. `src/proxy.ts` is only an early redirect, never the sole check. Do not create `middleware.ts`.
- Enable RLS with no policies on every table. The server's secret key bypasses RLS, so always check ownership in code.
- Use `SUPABASE_SECRET_KEY`, not the legacy `service_role` key.
- Storage and AI integrations sit behind their provider interfaces.
- Folders are logical records in Supabase. Do not mirror them in Google Drive.
- Moving items changes metadata only; never duplicate the file.
- Files upload directly from the browser to Blob or Drive. Do not pass large files through API routes.
- All schema changes go in new files under `supabase/migrations/`. Never edit an applied migration.

## Security rules

- Password checks: server only, constant-time comparison, fail closed.
- Sessions: HttpOnly, Secure (production), SameSite=Strict cookies; server-side expiry and revocation; invalidate when either password changes.
- Rate limits and lockouts are stored in the database, not in memory.
- Credentials: AES-256-GCM with `VAULT_ENCRYPTION_KEY`, a new random IV per value, history encrypted too. Dashboard API keys use `SETTINGS_ENCRYPTION_KEY`.
- Validate all input and check origin on state-changing requests.
- Cron endpoints require `CRON_SECRET`.
- Private media, downloads and the owner photograph require a session. Never place private files in `public/`.
- Public sharing uses revocable share links.

## Data rules

- Notes and credentials keep exactly three versions: current plus two previous. Username and password are versioned together.
- Updates and restores are one database transaction. A restore creates a new version; it never silently overwrites.
- Reject circular folder moves in the database, not only in the UI.
- Destructive deletion needs confirmation. A non-empty folder offers "move contents" or "delete permanently".
- Removing a cover image never deletes the source picture.
- Changing folder or album visibility never changes item visibility.
- Block uploads that would exceed the configured Blob budget.

## Code style

- No `any` unless justified in a comment.
- Small, reusable components; business logic stays in `services/`.
- Handle loading, empty and error states.
- Show useful error messages without internal details.
- Keep dependencies minimal.
- Explain where new files belong when adding them.

## UI

- Sci-fi HUD style: black background, neon cyan, electric blue, orange, white and light grey.
- Readability and function come before effects. Respect reduced-motion settings.
- Every major feature, including uploads and folder management, must work on desktop, tablet, Android and iPhone.
- Keyboard accessible, with sufficient contrast.

## Testing

Always cover what you touch:

- Login: wrong passwords, step skipping, missing variables, lockout, password change.
- Access control: anonymous requests to every protected route.
- Folders: nesting, cycles, deletion choices.
- Encryption: round trip, tampered data, no plaintext stored.
- Versions: never more than three; restore keeps history.
- Visibility: private stays private; revoked links fail.
- Reports: a repeated trigger sends one email.

Use mocks for external services in automated tests. Never test against production data.

## Documentation

- `.env.example` lists every variable with placeholders only.
- Keep `README.md`, `docs/DEPLOYMENT.md` and `docs/RECOVERY.md` current.
- Platform limits and APIs change. Check official documentation before relying on them.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
