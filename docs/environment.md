# Environment reference

Copy `.env.example` → `.env`. This checkout ships a pre-filled `.env` with the owner's
known identity and safe local defaults. **Nothing is required to render the site.**

Legend: 🔴 required for the API · 🟡 optional, enables a feature · 🟢 public, inlined at build time.

## 1. Identity / brand

| Variable                                                                                 | Default                        | Notes                                                                                       |
| ---------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------- |
| 🟢 `NEXT_PUBLIC_SITE_URL`                                                                | `http://localhost:3000`        | Canonical base for sitemap, robots, OG, JSON-LD. **Set to your real domain in production.** |
| 🟢 `NEXT_PUBLIC_OWNER_NAME`                                                              | `Vy Nguyễn Minh Khang`         | Full name                                                                                   |
| 🟢 `NEXT_PUBLIC_OWNER_HANDLE`                                                            | `MingKheng28`                  | GitHub handle                                                                               |
| 🟢 `NEXT_PUBLIC_OWNER_ROLE`                                                              | `Fullstack Software Engineer`  | Headline                                                                                    |
| 🟢 `NEXT_PUBLIC_OWNER_TAGLINE`                                                           | —                              | One-line value statement                                                                    |
| 🟢 `NEXT_PUBLIC_OWNER_EMAIL`                                                             | `onosocobo124@gmail.com`       | Contact + mailto fallback                                                                   |
| 🟢 `NEXT_PUBLIC_OWNER_LOCATION`                                                          | `Biên Hòa, Đồng Nai, Việt Nam` |                                                                                             |
| 🟢 `NEXT_PUBLIC_OWNER_TIMEZONE`                                                          | `Asia/Ho_Chi_Minh`             |                                                                                             |
| 🟢 `NEXT_PUBLIC_OWNER_AVATAR`                                                            | GitHub avatar URL              |                                                                                             |
| 🟢 `NEXT_PUBLIC_GITHUB_URL` / `LINKEDIN_URL` / `X_URL` / `FACEBOOK_URL` / `CALENDAR_URL` | GitHub set, others blank       | Blank socials are hidden automatically                                                      |
| 🟢 `NEXT_PUBLIC_DEFAULT_LOCALE`                                                          | `vi`                           | Default UI language hint                                                                    |
| 🟢 `NEXT_PUBLIC_OG_IMAGE`                                                                | `/api/og`                      | OG image route                                                                              |

## 2. Frontend runtime

| Variable                                       | Default                        | Effect                                                                               |
| ---------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------ |
| 🟢 `NEXT_PUBLIC_API_BASE_URL`                  | `http://localhost:4000/api/v1` | Where the browser and RSC fetch content                                              |
| 🟢 `NEXT_PUBLIC_OFFLINE_MODE`                  | `false`                        | `true` = never call the API; seed only. Useful for Vercel-only deploys and CI builds |
| 🟢 `NEXT_PUBLIC_ENABLE_ANALYTICS`              | `false`                        | Master switch for third-party scripts                                                |
| 🟢 `NEXT_PUBLIC_ENABLE_CONSENT_BANNER`         | `true`                         | GDPR-style consent gate                                                              |
| 🟢 `NEXT_PUBLIC_RESUME_PDF_URL` / `CV_PDF_URL` | `/cv/resume.pdf`, `/cv/cv.pdf` | Static export locations                                                              |
| `PORT_WEB`                                     | `3000`                         |                                                                                      |
| `BUILD_STANDALONE`                             | unset                          | `true` in the Docker build → Next standalone output                                  |

## 3. Backend runtime

| Variable                                  | Default                     | Notes                                                          |
| ----------------------------------------- | --------------------------- | -------------------------------------------------------------- |
| `NODE_ENV`                                | `development`               | `production` enables secure cookies, JSON logs                 |
| `PORT`                                    | `4000`                      |                                                                |
| `API_PREFIX`                              | `/api/v1`                   |                                                                |
| `LOG_LEVEL`                               | `info`                      | pino level                                                     |
| `CORS_ORIGINS`                            | `http://localhost:3000,...` | Comma-separated allow-list; `*` allowed but discouraged        |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | `60000` / `120`             | Global limit                                                   |
| `CONTACT_RATE_LIMIT_MAX`                  | `5`                         | Per 10 minutes per IP                                          |
| `TRUST_PROXY`                             | `false`                     | Set `true` behind nginx/ALB so IPs and rate limits are correct |

## 4. Database

| Variable                                     | Default                                                          | Notes                                     |
| -------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------- |
| 🔴 `DATABASE_URL`                            | `postgresql://signal:signal@localhost:5432/signal?schema=public` | Prisma pooled connection                  |
| 🔴 `DIRECT_DATABASE_URL`                     | same                                                             | Used by migrations (no pooler)            |
| `POSTGRES_USER` / `PASSWORD` / `DB` / `PORT` | `signal` / `signal` / `signal` / `5432`                          | Docker compose                            |
| `DB_POOL_MAX`                                | `10`                                                             |                                           |
| `DB_SSL`                                     | `false`                                                          | `true` for managed Postgres requiring TLS |

Without a reachable database the API serves seed content and the dashboard is read-only.

## 5. Authentication

| Variable                                        | Default                           | Notes                                                           |
| ----------------------------------------------- | --------------------------------- | --------------------------------------------------------------- |
| 🔴 `JWT_ACCESS_SECRET`                          | dev placeholder                   | **Rotate before deploying.** 32+ chars                          |
| 🔴 `JWT_REFRESH_SECRET`                         | dev placeholder                   | **Rotate before deploying.** Must differ from the access secret |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL`            | `15m` / `30d`                     |                                                                 |
| `JWT_ISSUER` / `JWT_AUDIENCE`                   | `signal-portfolio` / `signal-web` | Verified on every request                                       |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | seeded owner                      | Used by `db:seed` and by the database-free login fallback       |
| 🟡 `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`          | blank                             | Enables ClerkProvider + Clerk sign-in in the dashboard          |
| 🟡 `CLERK_SECRET_KEY`                           | blank                             | Enables server-side Clerk JWT verification via JWKS             |
| `CLERK_JWKS_URL`                                | blank                             | Override; defaults to `https://api.clerk.com/v1/jwks`           |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `SIGN_UP_URL` | `/sign-in`, `/sign-up`            |                                                                 |

## 6. CMS (Sanity — optional)

| Variable                           | Default      | Notes                                              |
| ---------------------------------- | ------------ | -------------------------------------------------- |
| 🟡 `NEXT_PUBLIC_CMS_PROVIDER`      | `local`      | Set `sanity` to read editorial content from Sanity |
| 🟡 `NEXT_PUBLIC_SANITY_PROJECT_ID` | blank        | Required when provider is `sanity`                 |
| `NEXT_PUBLIC_SANITY_DATASET`       | `production` |                                                    |
| `NEXT_PUBLIC_SANITY_API_VERSION`   | `2026-01-01` |                                                    |
| 🟡 `SANITY_API_TOKEN`              | blank        | Server-only; enables non-CDN reads                 |
| `SANITY_WEBHOOK_SECRET`            | blank        | For revalidation webhooks                          |

The Sanity document shape mirrors `database/seed/content.json` (`siteContent` singleton).

## 7. GitHub intelligence

| Variable                   | Default                  | Notes                                                                                                  |
| -------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------ |
| `GITHUB_USERNAME`          | `MingKheng28`            | Account to analyse                                                                                     |
| 🟡 `GITHUB_TOKEN`          | blank                    | Fine-grained PAT (`public_repo`, `read:user`). Lifts 60 → 5000 req/h and enables richer language bytes |
| `GITHUB_API_BASE`          | `https://api.github.com` | Point at GitHub Enterprise if needed                                                                   |
| `GITHUB_CACHE_TTL_SECONDS` | `900`                    | In-memory cache for live reads                                                                         |
| `GITHUB_SYNC_CRON`         | `0 */6 * * *`            | node-cron schedule for snapshot persistence                                                            |

## 8. AI (optional, OpenAI-compatible)

| Variable                           | Default                     | Notes                                                                 |
| ---------------------------------- | --------------------------- | --------------------------------------------------------------------- |
| 🟡 `AI_API_KEY`                    | blank                       | Without it the deterministic matcher is used — still fully functional |
| `AI_PROVIDER`                      | `openai`                    | Label only                                                            |
| `AI_BASE_URL`                      | `https://api.openai.com/v1` | Works with Azure, Groq, Together, Ollama, vLLM                        |
| `AI_MODEL`                         | `gpt-4o-mini`               |                                                                       |
| `AI_EMBEDDING_MODEL`               | `text-embedding-3-small`    | Reserved for future semantic matching                                 |
| `AI_MAX_TOKENS` / `AI_TEMPERATURE` | `1600` / `0.2`              |                                                                       |
| `AI_FALLBACK_LOCAL`                | `true`                      | On AI failure, return deterministic output instead of erroring        |

The LLM never changes the score — only suggestions and the cover letter.

## 9. Analytics

| Variable                                        | Notes                                       |
| ----------------------------------------------- | ------------------------------------------- |
| 🟡 `NEXT_PUBLIC_GA_MEASUREMENT_ID`              | GA4 `G-XXXX`. Loads only after consent      |
| 🟡 `NEXT_PUBLIC_CLARITY_PROJECT_ID`             | Microsoft Clarity. Loads only after consent |
| 🟡 `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`               | Plausible script                            |
| 🟡 `NEXT_PUBLIC_UMAMI_WEBSITE_ID` / `UMAMI_SRC` | Umami script                                |
| `ANALYTICS_SALT`                                | Reserved for hashing first-party IDs        |

First-party cookieless analytics is always on and needs no configuration.

## 10. Contact delivery

| Variable                                                 | Default                             | Notes                                                     |
| -------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------- |
| `MAIL_PROVIDER`                                          | `console`                           | `console` logs the message; `resend` or `smtp` deliver it |
| 🟡 `RESEND_API_KEY`                                      | blank                               | Required for `resend`                                     |
| `MAIL_FROM`                                              | `Portfolio <onboarding@resend.dev>` | Must be a verified sender on Resend                       |
| `MAIL_TO`                                                | owner email                         | Inbox destination                                         |
| 🟡 `SMTP_HOST` / `PORT` / `SECURE` / `USER` / `PASSWORD` | blank / 587 / false                 | Required for `smtp`                                       |
| 🟡 `CONTACT_WEBHOOK_URL`                                 | blank                               | Slack/Discord/automation webhook, fired alongside email   |

## 11. Storage

`STORAGE_DRIVER` (`local`|`s3`), `UPLOAD_DIR`, `MAX_UPLOAD_MB`, `S3_ENDPOINT`, `S3_REGION`,
`S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_BASE_URL`, `S3_FORCE_PATH_STYLE`.

Uploads go through **Dashboard → Media** (`POST /api/v1/admin/media`, multipart field `file`).
Only PNG, JPEG, WebP, GIF, AVIF and PDF are accepted, checked by file signature; SVG is refused.
Local uploads are the default. With `STORAGE_DRIVER=s3` files go to any S3-compatible bucket.
For Neon object storage use the branch's storage endpoint as `S3_ENDPOINT`, keep
`S3_FORCE_PATH_STYLE=true` (virtual-host URLs fail Neon's TLS certificate), and leave
`S3_PUBLIC_BASE_URL` blank: the bucket is private, so files are streamed by
`GET /api/v1/files/<key>`. Each `MediaAsset` row records its `driver`, so files uploaded
before a driver switch keep resolving.

## 12. SEO / integrations

`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION`, `INDEXNOW_KEY`,
`NEXT_PUBLIC_WEB3FORMS_KEY`, `SLACK_WEBHOOK_URL`, `DISCORD_WEBHOOK_URL`.

## 13. Deployment

`VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `VERCEL_TOKEN` (CI deploy job),
`DOCKER_REGISTRY`, `IMAGE_NAMESPACE`, `IMAGE_TAG`.

---

## Precedence and safety

- Root `.env` is loaded by both workspaces (`tsx --env-file=../.env`, `node --env-file=../.env`).
  Next.js additionally reads `frontend/.env*` if present.
- `NEXT_PUBLIC_*` is inlined at **build time** — redeploy after changing it.
- Server-only secrets (no `NEXT_PUBLIC_` prefix) never reach the browser bundle.
- `.env` is gitignored; `.env.example` is committed and contains no real secrets.
- `backend/src/config/env.ts` validates everything with zod and fails fast with a
  field-level report if a value is malformed.
