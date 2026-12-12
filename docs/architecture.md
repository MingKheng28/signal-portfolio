# Architecture

## System overview

```
┌──────────────────────────────────────────────────────────────────────┐
│ Browser                                                              │
│  Next.js 15 App Router · React 19 Server Components                  │
│  ├─ public site (14 sections, RSC data, client islands for motion)   │
│  ├─ /resume  ATS render + print stylesheet                           │
│  ├─ /career-lab  client tool, calls API, offline estimator fallback  │
│  ├─ /dashboard   owner console, JWT or Clerk session                 │
│  └─ /api/*  OG image, resume json/txt/pdf proxy                      │
└───────────────┬──────────────────────────────────────────────────────┘
                │ HTTPS JSON  (NEXT_PUBLIC_API_BASE_URL)
┌───────────────▼──────────────────────────────────────────────────────┐
│ Express 5 API  ·  /api/v1                                            │
│  helmet · cors · compression · rate limit · pino-http · zod          │
│  ├─ routes/public   content, projects, posts, resume, contact, events│
│  ├─ routes/auth     login, refresh (rotation + reuse detection), me  │
│  ├─ routes/github   profile, repos, analytics, sync, history         │
│  ├─ routes/career   match, cover-letter, job-targets, reports, roadmap│
│  └─ routes/admin    overview, generic CRUD, messages, audit, settings│
│  services: github · analysis · matcher · resume · mail · ai · content│
└───────────────┬──────────────────────────────────────────────────────┘
                │ Prisma 6
┌───────────────▼──────────────────────────────────────────────────────┐
│ PostgreSQL 16   ·  27 models  ·  12 enums  ·  seeded                 │
└──────────────────────────────────────────────────────────────────────┘
                ▲
                │ scheduled sync (node-cron, GITHUB_SYNC_CRON)
        GitHub REST API  ·  optional OpenAI-compatible LLM  ·  Sanity
```

## The three-tier content fallback

This is the central architectural decision. The public site must never render empty.

```
Sanity (when NEXT_PUBLIC_CMS_PROVIDER=sanity and project id set)
   ↓ unavailable
PostgreSQL via API (when DATABASE_URL reachable and seeded)
   ↓ unavailable
database/seed/content.json (bundled, imported by the web app at build time)
```

`frontend/src/lib/data.ts#get_content` is wrapped in React `cache()` so a single
request reads content once even when ten sections need it. `backend/src/services/content.service.ts`
mirrors the same logic: `databaseHealthyCached()` probes `SELECT 1` with a 15s TTL,
and every read falls back to `loadSeed()`.

Consequence: `npm run dev:web` alone produces the complete, populated site. No
database, no secrets, no network. This is also what makes a Vercel-only deployment viable.

## Canonical content model

`database/seed/content.json` is the single source of truth for seed content. Both
sides read the same file:

- web: `frontend/src/content/index.ts` imports it and exposes typed interfaces.
- API: `backend/src/data/seed.ts` reads it with `fs` at a path resolved from
  `import.meta.url`, so it works from both `src/` (tsx) and `dist/` (compiled).

`prisma/seed.ts` loads the same file into PostgreSQL. Editing content in the
dashboard writes to the database; editing the JSON changes the fallback. The two
never drift silently because the database read merges over the seed shape.

## Rendering strategy

| Route                       | Strategy                       | Why                                          |
| --------------------------- | ------------------------------ | -------------------------------------------- |
| `/`                         | SSG + `revalidate = 300`       | Content changes rarely; ISR keeps it fresh   |
| `/work`, `/work/[slug]`     | SSG via `generateStaticParams` | Ten known slugs                              |
| `/blog`, `/blog/[slug]`     | SSG via `generateStaticParams` | Four known slugs                             |
| `/resume`, `/github`        | SSG + revalidate               | Document-like, cacheable                     |
| `/career-lab`, `/dashboard` | Static shell + client data     | Interactive, per-user                        |
| `/api/og`                   | Dynamic route handler          | `ImageResponse`, per-title                   |
| `/api/resume/pdf`           | Dynamic                        | Proxies the API, falls back to static export |
| `/api/resume/json`, `/txt`  | Static route handlers          | Generated from content at build              |

Server Components fetch; only motion, forms, filters, the 3D scene and the
dashboard hydrate. `optimizePackageImports` covers `lucide-react`, `framer-motion`
and `@react-three/drei`.

## 3D lifecycle

- `next/dynamic(..., { ssr: false })` keeps Three.js out of the server bundle.
- WebGL support is probed once on mount; failure renders a procedural SVG poster.
- `prefers-reduced-motion` zeroes spin and drift and slows packets.
- One rAF loop (R3F's) drives node pulse, packet travel, dust rotation, group spin
  and the camera rig. No component creates its own loop.
- Geometry and materials are memoised; graph rebuilds only when `nodes`,
  `linkDensity`, `palette` or `seed` change — not on every slider move.
- `dpr` is capped by the quality control (1.0 / 1.6 / 2.0).
- Environment light is baked once (`frames={1}`, resolution 128) from `Lightformer`s,
  so there is no network HDR fetch and no per-frame cubemap render.
- Buffers are disposed on unmount; `preserveDrawingBuffer` enables PNG export.

## Authentication

Two providers, one API contract.

**Local credentials (default).** bcrypt(12) password hash in `User`. Login issues a
15-minute HS256 access token and a 30-day refresh token. The refresh token is stored
**hashed**; it rotates on every use and the old row is marked revoked. Presenting an
already-revoked token revokes the entire family for that user — stolen-token detection.
The refresh token travels as an httpOnly, sameSite=lax cookie (secure in production).

**Clerk (optional).** When `CLERK_SECRET_KEY` is set, the API verifies Clerk session
JWTs against the instance JWKS via `jose.createRemoteJWKSet`. The web app mounts
`ClerkProvider` only when a publishable key exists, and `middleware.ts` instantiates
`clerkMiddleware()` lazily under the same condition — so an unconfigured deployment
never touches Clerk code paths.

`requireAuth` accepts either; `requireRole` guards owner-only mutations. Every admin
mutation writes an `AuditLog` row.

When no database is reachable, login still works against the seeded `ADMIN_EMAIL` /
`ADMIN_PASSWORD` so the dashboard is demonstrable; reads show seed content and writes
return a clear 400 explaining how to enable persistence.

## Career intelligence

`matcher.service.ts` is pure and deterministic:

1. `extractKeywords(jd)` — curated taxonomy + synonym normalisation, frequency
   weighting, and a required/nice-to-have split. An explicit "nice to have" mention
   always overrides the requirements block, which otherwise runs on into the bonus
   section of long postings.
2. `buildProfileCorpus(...)` — skills (excluding `LEARNING` and <55% proficiency),
   project stacks/tags/titles, experience highlights/stacks/summaries, post tags,
   certification skills, profile summary.
3. `matchProfile(...)` — weighted coverage (62%), TF-IDF cosine (28%), seniority fit (10%).
4. Gaps → prioritised list with a resource and week estimate → roadmap items.
5. `atsChecks(...)` — eight parser-oriented checks against the plain-text export.

`ai.service.ts` optionally rewrites suggestions and the cover letter through any
OpenAI-compatible endpoint. It never changes the score, and failures fall back to the
deterministic output when `AI_FALLBACK_LOCAL=true`.

`analysis.service.ts` derives language shares (byte-weighted when the languages
endpoint is available, repo-size weighted otherwise), specialisation scores from
name/description/topic/language patterns with a recency factor, a transparent
nine-signal repository hygiene score, a 26-week activity grid from public events, and
cadence/streak statistics.

## Observability

- `pino` + `pino-http`, structured JSON in production, pretty in development.
- `/api/v1/health` reports uptime and database reachability; it never 500s when the
  database is down, because seed mode is a valid operating state.
- First-party cookieless analytics: anonymous visitor/session IDs in local/session
  storage, page views and labelled clicks posted to `/analytics/events`.
- Third-party analytics (GA4, Clarity, Plausible, Umami) load only after explicit
  consent, and only when their IDs are configured.

## Security posture

helmet headers, explicit CORS allow-list, JSON body limit 2MB, global and per-route
rate limits, contact honeypot + stricter limit, zod validation at every boundary,
hashed refresh tokens, bcrypt passwords, no secrets in the client bundle, `.env`
gitignored, non-root Docker users, CodeQL weekly, dependabot weekly.

## Key decisions

| Decision                      | Alternative rejected     | Reason                                                                                                     |
| ----------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Separate Express API          | Next route handlers only | The brief asks for Node/Express/Prisma; a real API also serves the dashboard, cron sync and PDF generation |
| Seed JSON shared by both apps | Duplicate fixtures       | One source of truth, no drift, site works offline                                                          |
| Hand-drawn SVG charts         | Recharts/Chart.js        | Full palette control, direct labels, zero dependency weight                                                |
| Procedural project art        | Stock screenshots        | No missing assets, on-brand, deterministic per slug                                                        |
| Deterministic matcher first   | LLM-only scoring         | Reproducible, free, works without a key; LLM only improves prose                                           |
| Optional Clerk/Sanity         | Hard dependency          | Zero-config boot is a product requirement                                                                  |
| npm workspaces                | Turborepo/Nx             | Two packages do not need a build orchestrator                                                              |
