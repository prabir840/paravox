# API_DOCUMENTATION.md: PARAVOX

> Private application API. Folder create/update routes are implemented; remaining endpoints are planned.

Private API for the PARAVOX app only. It is not a public API.

## 1. Conventions

- Base path `/api`; JSON; timestamps in ISO 8601 UTC; sizes in bytes; UUID IDs.
- **Auth:** session cookie on every route unless marked otherwise.
- Changing requests require a matching `Origin`.
- Validate path, query and body with `zod`.
- Lists accept `limit` (default 50, max 100) and `cursor`.
- Private responses use `Cache-Control: private, no-store`.

```json
{ "data": {}, "nextCursor": null }
```

```json
{ "error": { "code": "version_conflict", "message": "This item changed. Reload and try again." } }
```

| Status | Codes |
|---|---|
| 400 | `invalid_input` |
| 401 | `unauthenticated`, `invalid_password` |
| 403 | `forbidden` |
| 404 | `not_found` |
| 409 | `version_conflict`, `name_exists`, `folder_cycle`, `folder_not_empty` |
| 413 | `file_too_large`, `storage_budget_exceeded` |
| 429 | `rate_limited` |
| 502 | `provider_error` |
| 503 | `storage_unavailable` |
| 500 | `internal_error` |

## 2. Authentication

| Method and path | Auth | Body |
|---|---|---|
| `POST /auth/step-one` | None | `{ password }` |
| `POST /auth/step-two` | Step cookie | `{ password }` |
| `POST /auth/logout` | Session | |
| `POST /auth/logout-all` | Session | |
| `GET /auth/session` | Session | Returns expiry |
| `GET /owner/photo` | Session | Returns image |

## 3. Folders

| Method and path | Purpose |
|---|---|
| `GET /folders?parentId=&q=&sort=` | List or search folders (planned; the protected folder page currently reads root folders server-side) |
| `POST /folders` | Create a root folder: `{ name, description? }` (implemented) |
| `GET /folders/:id` | Details and breadcrumbs |
| `GET /folders/:id/items?type=&sort=` | Contents (`root` allowed as ID) |
| `PATCH /folders/:id` | Rename and describe: `{ name?, description? }` (implemented); move and visibility are planned |
| `DELETE /folders/:id` | Body: `{ mode: "move", targetId }` or `{ mode: "delete", confirm: true }` |
| `PUT /folders/:id/cover` | `{ mediaId }` or a completed upload reference |
| `DELETE /folders/:id/cover` | Restore default |
| `POST /items/move` | `{ items: [{ type, id }], targetFolderId }` |
| `POST /items/copy` | Notes and documents only |

Making anything public requires `"confirmPublic": true`.

## 4. Pictures, videos and albums

| Method and path | Purpose |
|---|---|
| `POST /uploads/media/token` | `{ kind, name, mimeType, size, folderId? }` |
| `POST /uploads/media/complete` | `{ mediaId }`; server verifies the file |
| `DELETE /uploads/media/:id` | Cancel |
| `GET /media?kind=&q=&folderId=&albumId=` | List |
| `GET /media/:id/content` | File; supports `Range` |
| `PATCH /media/:id` | Name, folder, album, visibility |
| `DELETE /media/:id` | Delete |
| `POST /media/:id/share` | `{ confirmPublic, expiresAt? }`; returns the link once |
| `DELETE /media/:id/share` | Revoke |
| `GET`, `POST /albums` | List, create |
| `GET`, `PATCH`, `DELETE /albums/:id` | View, edit, delete |
| `GET /share/:token` (no `/api`) | **No auth**; shared file only |

## 5. Documents

| Method and path | Purpose |
|---|---|
| `POST /documents/uploads` | `{ name, mimeType, size, folderId? }`; returns resumable URL |
| `POST /documents/uploads/:id/complete` | Verify and mark ready |
| `DELETE /documents/uploads/:id` | Cancel |
| `GET /documents` | List and search |
| `GET /documents/:id/download` | Download |
| `GET /documents/:id/preview` | Safe preview |
| `PATCH /documents/:id` | Rename, move |
| `DELETE /documents/:id` | Delete |
| `PUT`, `DELETE /documents/:id/public` | Grant (with confirmation) or remove permission |

## 6. Credentials

| Method and path | Purpose |
|---|---|
| `GET /passwords?q=` | List **without** usernames or passwords |
| `POST /passwords` | `{ websiteName, websiteUrl, username, password, category? }` |
| `POST /passwords/:id/reveal` | Decrypt current or `{ slot }` |
| `PATCH /passwords/:id` | Requires `versionNo`; send username and password together |
| `DELETE /passwords/:id` | Delete with history |
| `GET /passwords/:id/versions` | Version dates only |
| `POST /passwords/:id/restore` | `{ slot, versionNo }` |

## 7. Notes

| Method and path | Purpose |
|---|---|
| `GET /notes?q=&folderId=` | List and search |
| `POST /notes` | `{ title, content, folderId? }` |
| `GET /notes/:id` | Read |
| `PATCH /notes/:id` | `{ title, content, versionNo }` |
| `DELETE /notes/:id` | Delete |
| `GET /notes/:id/versions` | History |
| `POST /notes/:id/restore` | `{ slot, versionNo }` |

## 8. Dashboard, storage, AI, reports and settings

| Method and path | Purpose |
|---|---|
| `GET /dashboard` | Counts and status |
| `GET /storage` | Usage with source labels |
| `GET /monitoring` | Latest snapshot |
| `POST /ai/test` | Test connection |
| `POST /ai/analyze` | Run analysis |
| `GET /ai/analyses` | History |
| `GET /reports` | Report and delivery history |
| `POST /reports/test-email` | Send test |
| `GET`, `PATCH /settings` | Preferences; API keys are write-only |
| `GET /security/events` | Recent events |

Login passwords have no settings endpoint.

## 9. Scheduled and health endpoints

These require `Authorization: Bearer <CRON_SECRET>`, not a session.

| Method and path | Purpose |
|---|---|
| `POST /cron/tick` | Run due checks, alerts and reports |
| `POST /cron/heartbeat` | Daily database check |
| `POST /cron/cleanup` | Retention, abandoned uploads, delete retries |
| `GET /health` | App and database status for the external monitor |

Jobs must be safe to run twice. Vercel Cron calls use `GET`, so add a `GET` handler for any job scheduled there.

## 10. Example

```http
PATCH /api/notes/3f0c2a10-0000-4000-8000-000000000000
Content-Type: application/json

{ "title": "Ideas", "content": "Updated text", "versionNo": 2 }
```

```json
{ "data": { "versionNo": 3 } }
```
