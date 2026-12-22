# API design

Base URL: `http://localhost:4000/api/v1` (configurable via `API_PREFIX`).

Every response is enveloped:

```jsonc
// success
{ "success": true, "data": <payload>, "meta": { ... }? }
// error
{ "success": false, "error": { "code": "NOT_FOUND", "message": "...", "details": null } }
```

Error codes: `BAD_REQUEST` 400 · `UNAUTHORIZED` 401 · `FORBIDDEN` 403 · `NOT_FOUND` 404 ·
`CONFLICT` 409 · `RATE_LIMITED` 429 · `UPSTREAM_ERROR` 502 · `INTERNAL_ERROR` 500 ·
`VALIDATION_ERROR` 400 (zod field errors in `details`).

Auth: `Authorization: Bearer <accessToken>` or the `signal_access` cookie.
Refresh: httpOnly `signal_refresh` cookie. Admin routes require role `OWNER`/`ADMIN`.

---

## Meta & health

| Method | Path      | Auth | Notes                                                                                   |
| ------ | --------- | ---- | --------------------------------------------------------------------------------------- |
| GET    | `/health` | —    | `{ status, uptime, database, environment, timestamp }`. Always 200; seed mode is valid. |
| GET    | `/meta`   | —    | Feature flags: database, githubToken, ai, clerk, mail provider.                         |
| GET    | `/`       | —    | Endpoint index.                                                                         |

## Public content

| Method | Path                   | Notes                                                                                                                                                          |
| ------ | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/content`             | Full content model. `meta.source` = `database` \| `seed`.                                                                                                      |
| GET    | `/content/:collection` | One of `profile, socials, stats, experience, education, skills, projects, posts, certifications, roadmap, goals, contributions, testimonials, github, resume`. |
| GET    | `/projects/:slug`      | Single project case study.                                                                                                                                     |
| GET    | `/posts/:slug`         | Single post; increments `views` when the database is up.                                                                                                       |

## Resume exports

| Method | Path                             | Notes                                                                    |
| ------ | -------------------------------- | ------------------------------------------------------------------------ |
| GET    | `/resume.json`                   | JSON Resume v1.0.0.                                                      |
| GET    | `/resume.txt`                    | ATS-safe plain text, single column.                                      |
| GET    | `/resume.pdf?variant=resume\|cv` | pdfkit, selectable text, A4. `cv` adds roadmap + goals and all projects. |

The web app exposes the same three at `/api/resume/{json,txt,pdf}`; the PDF handler
proxies the API and falls back to the pre-built `frontend/public/cv/*.pdf`.

## Contact & engagement

| Method | Path                | Body                                                                                       | Notes                                                                                                                                                |
| ------ | ------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/contact`          | `{ name, email, company?, subject, message, intent, budget?, timeline?, website? }`        | `website` is a honeypot (must be empty). 5 requests / 10 min / IP. Persists to `ContactMessage`, delivers via console/Resend/SMTP, optional webhook. |
| POST   | `/subscribe`        | `{ email, name?, source? }`                                                                | Upserts `Subscriber`. Requires database.                                                                                                             |
| POST   | `/analytics/events` | `{ type, path, sessionId, visitorId, referrer?, device?, browser?, duration?, metadata? }` | First-party, cookieless. Accepts without a database.                                                                                                 |

`intent` ∈ `opportunity | freelance | collaboration | question`.

## Auth

| Method | Path               | Body                         | Notes                                                                                                                                                                           |
| ------ | ------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/auth/login`      | `{ email, password }`        | Returns `{ user, accessToken, refreshToken, expiresIn }`, sets refresh cookie. 20 attempts / 15 min. Works without a database using seeded owner credentials (`mode: "local"`). |
| POST   | `/auth/refresh`    | cookie or `{ refreshToken }` | Rotates. Reuse of a revoked token revokes the whole family.                                                                                                                     |
| POST   | `/auth/logout`     | —                            | Revokes the presented refresh token, clears the cookie.                                                                                                                         |
| GET    | `/auth/me`         | Bearer                       | Current claims.                                                                                                                                                                 |
| POST   | `/auth/bootstrap`  | `{ email, password }`        | Creates the first owner only when `User` count is 0; otherwise 409.                                                                                                             |
| GET    | `/auth/session-id` | —                            | UUID helper for analytics.                                                                                                                                                      |

## GitHub intelligence

| Method | Path                | Auth   | Notes                                                                                                                                                                     |
| ------ | ------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/github/profile`   | —      | Username, avatar, bio, followers, repo count, `source`.                                                                                                                   |
| GET    | `/github/repos`     | —      | Repository list.                                                                                                                                                          |
| GET    | `/github/analytics` | —      | Languages, specializations, per-repo hygiene signals, profile score, 26-week activity grid, cadence. Cached `GITHUB_CACHE_TTL_SECONDS`; refetch with `POST /github/sync`. |
| POST   | `/github/sync`      | Bearer | Clears cache, refetches, persists a `GithubSnapshot`, writes an audit row.                                                                                                |
| GET    | `/github/history`   | Bearer | Last 30 snapshots.                                                                                                                                                        |

Live fetch failures degrade to the bundled snapshot with `source: "seed"` — never a 500.

## Career

| Method       | Path                        | Body / notes                                                                                                                                                                                                                                                                                                                                    |
| ------------ | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST         | `/career/match`             | `{ jobDescription (40–20000 chars), label?, company?, role?, url?, save?, useAi? }` → `{ score, verdict, similarity, coverage, seniority, matched[], gaps[], strengths[], suggestions[], tailoredBullets[], atsChecks[], roadmap[], coverLetter?, engine, reportId, resumeText }`. `save: true` persists a `JobTarget` + `MatchReport`. Bearer. |
| POST         | `/career/cover-letter`      | `{ jobDescription, company?, role? }` → `{ coverLetter, matched, score }`. Deterministic template without an AI key. Bearer.                                                                                                                                                                                                                    |
| GET          | `/career/reports`           | Bearer. Last 50 reports with their job targets.                                                                                                                                                                                                                                                                                                 |
| DELETE       | `/career/reports/:id`       | Bearer.                                                                                                                                                                                                                                                                                                                                         |
| GET/POST     | `/career/job-targets`       | Bearer. POST `{ company, role, location?, url?, salaryRange?, description, notes?, status? }`.                                                                                                                                                                                                                                                  |
| PATCH/DELETE | `/career/job-targets/:id`   | Bearer. Partial update / delete.                                                                                                                                                                                                                                                                                                                |
| POST         | `/career/roadmap/from-gaps` | Bearer. `{ jobDescription }` → creates `RoadmapItem` rows from the detected gaps.                                                                                                                                                                                                                                                               |

Verdict bands: `STRONG ≥ 80` · `GOOD ≥ 65` · `PARTIAL ≥ 45` · `WEAK < 45`.

## Admin

All require Bearer. All writes require a reachable database and return a clear 400 otherwise.

| Method | Path                           | Notes                                                                                                                                    |
| ------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/admin/overview`              | Counts, recent messages, recent reports, traffic (events, visitors, top paths, 30-day series), GitHub signal, content source.            |
| GET    | `/admin/:resource`             | List. Resources: `projects, experience, skills, posts, roadmap, goals, certifications, contributions, testimonials, socials, education`. |
| POST   | `/admin/:resource`             | Create, zod-validated per resource.                                                                                                      |
| PATCH  | `/admin/:resource/:id`         | Partial update.                                                                                                                          |
| DELETE | `/admin/:resource/:id`         | Delete; the removed row is preserved in the audit metadata.                                                                              |
| POST   | `/admin/:resource/reorder`     | `{ ids: string[] }` → rewrites `order` 1..n.                                                                                             |
| GET    | `/admin/messages/list?status=` | Contact inbox.                                                                                                                           |
| PATCH  | `/admin/messages/:id`          | `{ status: NEW\|READ\|REPLIED\|ARCHIVED\|SPAM }`, stamps `repliedAt`.                                                                    |
| GET    | `/admin/audit/list`            | Last 100 audit rows with actor.                                                                                                          |
| GET    | `/admin/settings/list`         | Site settings.                                                                                                                           |
| PUT    | `/admin/settings/:key`         | `{ value: any }` upsert.                                                                                                                 |

Every create/update/delete writes an `AuditLog` (`CREATE | UPDATE | DELETE | LOGIN | SYNC | PUBLISH | EXPORT`).

## Rate limits

| Scope                   | Window | Max |
| ----------------------- | ------ | --- |
| Global (`RATE_LIMIT_*`) | 60s    | 120 |
| Contact                 | 10 min | 5   |
| Auth                    | 15 min | 20  |

Standard `RateLimit-*` headers (draft-7). Exceeding returns 429 with the enveloped error.

## Web app route handlers

| Path                                                                | Purpose                                |
| ------------------------------------------------------------------- | -------------------------------------- |
| `/api/og?title=&subtitle=`                                          | 1200×630 OpenGraph image via `next/og` |
| `/api/resume/json`                                                  | JSON Resume from the content model     |
| `/api/resume/txt`                                                   | ATS plain text                         |
| `/api/resume/pdf?variant=`                                          | API proxy → static export fallback     |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/icon.svg` | SEO surfaces                           |
