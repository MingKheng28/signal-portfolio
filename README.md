# Vy Nguyễn Minh Khang — Portfolio

A production-grade personal portfolio for a software engineer: an editorial public site, an ATS-safe resume engine, a GitHub-derived career-intelligence lab, and a full owner dashboard — one content model feeding all four.

Built for **Vy Nguyễn Minh Khang** (Ming Kheng, [@MingKheng28](https://github.com/MingKheng28)), backend and fullstack developer (Node.js · TypeScript · Spring Boot · PostgreSQL · real-time · identity).

```
Next.js 15 · React 19 · TypeScript · Tailwind 4 · Framer Motion · shadcn-style UI
Express 5 · Prisma 6 · PostgreSQL 16 · JWT + Clerk · Sanity-optional CMS · Docker · GitHub Actions
```

---

## Why this exists

Most portfolios are brochures. They neither prove engineering depth nor help the owner decide what to learn next, and recruiters still re-key everything into an ATS.

This one is built as a system:

| Surface              | What it does                                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Public site**      | Seven-section homepage planted from canopy to root, light/dark, EN/VI                                                   |
| **Resume engine**    | One content model → HTML, ATS `.txt`, PDF (resume + full CV), JSON Resume v1.0.0                                        |
| **Career Lab**       | Paste a job description → TF-IDF match score, skill gaps, tailored bullets, ATS checks, generated roadmap, cover letter |
| **GitHub analytics** | Language distribution, inferred specializations, repository hygiene score, activity cadence — from the real public API  |
| **Owner dashboard**  | CRUD over every content type, messages, match reports, first-party traffic, drag-reorder, saved views, undo             |

The career-intelligence idea is the one popularised by [`career-ops`](https://github.com/career-ops-hq/career-ops) (88k★) and [`Resume-Matcher`](https://github.com/srbhr/Resume-Matcher) (29.5k★): read the account, understand the specialisation, compare against a target, and turn the distance into a curriculum.

---

## Quick start

```bash
git clone <your-repo-url> signal && cd signal
cp .env.example .env          # already pre-filled in this checkout
npm install

# Web only — fully populated, no database or secrets required
npm run dev:web               # http://localhost:3000

# Full stack
npm run docker:up             # PostgreSQL + API + web
npm run db:push && npm run db:seed
npm run dev                   # API :4000 + web :3000
```

Open **http://localhost:3000**. The site renders completely from bundled seed content even with no database running — the API is preferred, the seed is the guaranteed fallback.

**Dashboard:** http://localhost:3000/dashboard · sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env`. After changing `ADMIN_PASSWORD`, run `npm run admin:password --workspace backend` to update the stored owner. Production refuses to start with the example secrets or the example password.

**Career Lab:** sign in at http://localhost:3000/dashboard, open the _Career Lab_ tab, press _Load sample JD_, then _Analyze match_.

### Scripts

| Command                                     | Purpose                                                    |
| ------------------------------------------- | ---------------------------------------------------------- |
| `npm run dev`                               | API + web concurrently                                     |
| `npm run build`                             | Build both workspaces                                      |
| `npm run lint` / `typecheck` / `test`       | Quality gates                                              |
| `npm run verify`                            | format + lint + typecheck + build                          |
| `npm run db:push` / `db:seed` / `db:studio` | Prisma workflow                                            |
| `npm run cv:pdf` / `cv:json`                | Regenerate static resume exports into `frontend/public/cv` |
| `npm run docker:up` / `docker:down`         | Full container stack                                       |
| `npm run clean`                             | Remove build artefacts                                     |

---

## Repository layout

```
.
├── frontend/                 Next.js 15 App Router
│   └── src/
│       ├── app/              routes, API handlers, sitemap/robots/manifest/OG
│       ├── components/
│       │   ├── ui/           design-system primitives + hand-drawn SVG charts
│       │   ├── sections/     homepage sections, plus those on /roadmap and the dashboard's GitHub tab
│       │   ├── dashboard/    owner console (CRUD, messages, reports, traffic)
│       │   ├── career/       Career Lab
│       │   ├── blog/         searchable post list
│       │   ├── auth/         optional Clerk bridge
│       │   └── site/         nav, footer, consent, analytics
│       ├── content/          typed access to the canonical seed
│       └── lib/              data layer, i18n, SEO, resume export, utils
├── backend/                  Express 5 + Prisma 6
│   ├── prisma/               schema.prisma + seed.ts
│   ├── src/
│   │   ├── routes/           public, auth, github, career, admin
│   │   ├── services/         github, analysis, matcher, resume, mail, ai, content
│   │   ├── middleware/       auth, rate limiting
│   │   └── lib/              env, prisma, tokens, errors, http, logger
│   └── tests/                engine unit tests (vitest)
├── database/
│   ├── seed/content.json     canonical content — shared by web and API
│   ├── migrations/           SQL init for Docker
│   └── ERD.md                entity relationship documentation
├── infrastructure/
│   ├── docker/               Dockerfiles, compose, nginx
│   └── k8s/                  optional manifests
├── docs/                     research, design system, architecture, API, deployment
├── scripts/                  CV export, clean
└── .github/                  CI, release, CodeQL, dependabot, templates
```

---

## Pages

The homepage has seven sections: Hero · About (with awards and certificates) · Experience and education · Selected work · Writing · Skills · Contact.

Dedicated routes: `/work`, `/work/[slug]`, `/blog`, `/blog/[slug]`, `/resume`, `/roadmap` (roadmap, career goals, open source), and the owner-only `/dashboard`, which also holds the GitHub analytics and Career Lab tabs (`/github` and `/career-lab` redirect there).

---

## Design system

**Concept — a terrarium.** The homepage descends from the light in the canopy to stone and root, because the part of a system that matters most is below the surface. Photographic plants stand on a shelf of moss at every layer, lean in from both edges and sway when touched. Light is the default.

- **Type:** Bricolage Grotesque (display) · Be Vietnam Pro (body, full Vietnamese diacritics) · JetBrains Mono (code and data)
- **Tokens:** semantic CSS variables (`--bg`, `--surface`, `--overlay`, `--scrim`, `--line`, `--text*`, `--accent`, `--success`, `--warning`, `--danger`, `--info`) swapped by theme
- **Motion:** an opening where leaves part, wind and touch on the plants, expo-out reveals — all off under `prefers-reduced-motion`
- **Charts:** hand-drawn SVG (donut, bars, radar, heatmap, sparkline, score ring) — no chart dependency, direct labels, garden-derived hues

Full specification: [docs/design-system.md](docs/design-system.md).

### The plants

Seven CC0 scans from [Poly Haven](https://polyhaven.com), photographed once and shipped as cut-out WebP layers in `frontend/public/garden`: single plants, and wide planted shelves that cover the seam between two sections. Nothing is rendered in 3D in the browser. The breeze is CSS; `frontend/src/lib/garden/sway.ts` bends a plant when a pointer or finger brushes it. `layout.ts` is the planting plan. Project cards, case studies and social cards use the same pictures.

---

## Recruiter & ATS behaviour

- First viewport carries role, value statement and two actions (resume, contact). Nothing in the hero waits for JavaScript to be readable.
- `/resume` is a single-column, real-heading, selectable-text render with a print stylesheet.
- Four exports: designed PDF, full CV PDF, plain `.txt`, JSON Resume v1.0.0.
- Eight automated ATS checks (contact in body, standard headings, unambiguous dates, keyword coverage, length, bullets, layout).
- Schema.org `Person`, `ProfilePage`, `WebSite`, `BlogPosting`, `SoftwareSourceCode`, `BreadcrumbList`; sitemap, robots, OG image route, manifest.

Details: [docs/ats-recruiter-guide.md](docs/ats-recruiter-guide.md).

---

## Career Lab scoring

Deterministic, reproducible, no API key required:

```
score = 0.62 · weighted keyword coverage
      + 0.28 · TF-IDF cosine similarity (JD ↔ whole profile corpus)
      + 0.10 · seniority fit
```

A curated taxonomy normalises synonyms (`nodejs → node.js`, `k8s → kubernetes`, …). Skills marked `LEARNING` count as **gaps, not matches**. Gaps become roadmap items with a resource and a week estimate. When `AI_API_KEY` is set, an OpenAI-compatible model rewrites the narrative suggestions and cover letter — never the score.

---

## Configuration

Everything is optional except `DATABASE_URL` for the API. The app boots with zero secrets.

`.env` in this checkout is already pre-filled with the known identity (name, handle, email, location, avatar, GitHub username) and safe local defaults. Fill the blanks gradually: `GITHUB_TOKEN`, `AI_API_KEY`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_CLARITY_PROJECT_ID`, Clerk keys, Sanity project, mail provider.

Full reference: [docs/environment.md](docs/environment.md) · `.env.example`.

---

## Deployment

- **Vercel** — web and API in one project (`vercel.json`), or the web alone with the seed fallback. [docs/deployment.md](docs/deployment.md)
- **Docker** — `npm run docker:up` builds PostgreSQL 16 + API + web, optional nginx profile.
- **CI/CD** — `.github/workflows/ci.yml` (lint, typecheck, tests, build, live PostgreSQL migrate + seed + API smoke test, Docker build, audit), `release.yml` (GHCR images + GitHub release + optional Vercel deploy), `codeql.yml`.

---

## Documentation

| Doc                                                              | Contents                                                                                              |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [docs/research.md](docs/research.md)                             | GitHub portfolio research: 20+ repos, stars/forks, UI/UX, colour, type, motion, a11y, conversion, ATS |
| [docs/architecture.md](docs/architecture.md)                     | System design, data flow, fallback strategy, decisions                                                |
| [docs/design-system.md](docs/design-system.md)                   | Palette, type scale, spacing, motion, components                                                      |
| [docs/component-architecture.md](docs/component-architecture.md) | Component tree and responsibilities                                                                   |
| [docs/api-design.md](docs/api-design.md)                         | Every endpoint, contracts, errors, auth                                                               |
| [docs/database-schema.md](docs/database-schema.md)               | Models, enums, indexes, relations                                                                     |
| [docs/deployment.md](docs/deployment.md)                         | Vercel, Docker, nginx, CI/CD, runbook                                                                 |
| [docs/environment.md](docs/environment.md)                       | Every variable, required/optional, effect                                                             |
| [docs/ats-recruiter-guide.md](docs/ats-recruiter-guide.md)       | HR perspective and ATS compatibility                                                                  |
| [docs/roadmap.md](docs/roadmap.md)                               | What to build next                                                                                    |

---

## Content honesty

Seed content is derived from real public GitHub activity (12 repositories, languages, push dates). Experience entries, project narratives and metrics are **editable seed copy**, not verified employment history — replace them in the dashboard or in `database/seed/content.json` before publishing. Nothing in the analytics is invented: stars and forks show the real values, and the hygiene score lists every signal it uses.

## License

MIT — see [LICENSE](LICENSE). Contributing: [CONTRIBUTING.md](CONTRIBUTING.md). Security: [SECURITY.md](SECURITY.md).
