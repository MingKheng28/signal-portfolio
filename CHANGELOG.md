# Changelog

All notable changes to this project are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
versioning follows [SemVer](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Production runs on Vercel at https://vnminhkhang.cv, deployed from `release/product` only.
- Web and API deploy together from one Vercel project (`vercel.json` services). The media library builds file links from the current host.
- Node 24 everywhere (CI, Docker, `.nvmrc`); the minimum is 22.12, which Vite 7 needs.
- Without an API the site no longer calls one: the contact form opens an email, and the newsletter form and dashboard sign-in are off.
- Redesigned the site as a terrarium: the homepage descends from light to dark, in misted greens with one flower colour, set in Bricolage Grotesque and Be Vietnam Pro. Light is the default.
- The site is a personal portfolio, no longer a product called SIGNAL: the menu, footer, titles and share cards say "Portfolio" with the owner's name. Its own project entry is `personal-portfolio`, last in the list.
- New logo: the wordmark MINH KHANG, with the arms of the K drawn as two leaves. The browser icon is MK.
- The portrait in About sits in a square-cut dark plate with the name below it.
- The homepage has seven sections. Certifications moved into About, the resume links into Contact.
- HeyRoom, ANTIRING and NeverMind are introduced on the work page without links, since their source is private.
- Three projects joined the work page: Coffee Shop Builder, Mặt B của cơn mưa and a practice rebuild of the TurboTenant landing pages.
- Thi Bằng Lái Xe is described from its own README: an ASP.NET Core website and REST API over SQL Server built as a group, not a static site.
- The homepage features the three projects with real pictures of the product: SSO VietProDev, Enterprise Dashboard Management and Thi Bằng Lái Xe.
- Project cards and case studies show real screenshots of the project; one without any keeps its small terrarium of scanned plants. The lead project is shown large.
- The opening screen is a clearing in the foliage with the name at full width. Its figures moved to About.
- Skills are layered like soil, from what visitors see down to the data.
- Charts use six hues checked for colour-blind separation, with hatching and printed values.
- Every page has its own social card.
- The site now carries the owner's real name, Vy Nguyễn Minh Khang, everywhere that is formal. The nickname Ming Kheng stays in About, in search metadata and in the GitHub handle.
- Experience, education, skills and awards are the owner's real ones. Placeholder jobs, testimonials and planned certificates are gone; personal projects are listed as projects only.

### Added

- Layered plant photographs across the homepage, with a planted shelf between sections. They move in the breeze and sway when touched.
- An opening where leaves cover the screen, then part. It plays once per session and can be skipped.
- `/roadmap` with the roadmap, goals and open source sections that left the homepage.
- Vietnamese for the Career Lab, form errors, GitHub analytics, blog list and footer.

### Fixed

- Dashboard: new records save, edits no longer fail on empty fields, deletes no longer report failure, and Undo really keeps the record.
- Vietnamese letters no longer break the PDF exports or their download names.
- Vietnamese roles, highlights and project taglines show when content comes from the API.
- The homepage renders without JavaScript.
- Section links land below the navigation and highlight the right item.

### Removed

- The "service constellation" scene, Three.js, React Three Fiber and the `NEXT_PUBLIC_ENABLE_3D` setting.

## [1.0.0] — 2026-12-12

Initial production-ready release.

### Added

**Platform**
- npm workspaces monorepo: `frontend`, `backend`, `database`, `infrastructure`, `docs`, `scripts`.
- Canonical content model in `database/seed/content.json`, shared by the web app and the API.
- Three-tier content fallback: Sanity → PostgreSQL API → bundled seed. The site renders fully with no secrets and no database.
- Pre-filled `.env` plus a complete `.env.example` covering 13 configuration groups.

**Frontend**
- Next.js 15 App Router, React 19, TypeScript strict, Tailwind CSS 4, Framer Motion, shadcn-style Radix primitives.
- All 14 required sections: Hero, About, Experience, Skills, Project showcase, Blog, Resume, CV download, Certifications, Personal development roadmap, Open source, GitHub analytics, Career goals, Contact.
- Routes: `/`, `/work`, `/work/[slug]`, `/blog`, `/blog/[slug]`, `/resume`, `/github`, `/career-lab`, `/dashboard`, plus 404, error and loading boundaries.
- Live React Three Fiber "service constellation": five domain clusters, instanced nodes, additive edges, travelling packets, drifting dust, fog, bloom, vignette, optional depth of field, baked environment light, damped orbit + wheel zoom, capped DPR, one rAF loop.
- Permanent 3D control console: 8 sliders, 2 selects, 4 toggles, reset / randomize / export-PNG, FPS and node readouts, persisted to localStorage.
- Procedural SVG poster fallback when WebGL is unavailable or motion is reduced.
- Dark/light themes on semantic CSS tokens; EN/VI bilingual UI dictionary and profile content.
- Hand-drawn SVG charts: donut, bars, radar, activity heatmap, sparkline, score ring — no chart dependency.
- Deterministic procedural project cover art per slug.
- Fixed nav with scroll state, IntersectionObserver section tracking, scroll progress, mobile drawer, theme and locale toggles, always-reachable resume CTA.
- Custom palette-matched scrollbars; grain, aurora and grid ambient layers.
- SEO: sitemap, robots, manifest, SVG icon, dynamic 1200×630 OG image route, Schema.org Person / ProfilePage / WebSite / BlogPosting / SoftwareSourceCode / BreadcrumbList.
- Consent-gated GA4, Clarity, Plausible and Umami; always-on first-party cookieless analytics.

**Resume engine**
- ATS-safe single-column document with print stylesheet.
- Four exports: resume PDF, full CV PDF, plain `.txt`, JSON Resume v1.0.0.
- Eight automated ATS compatibility checks surfaced on `/resume` and in every match report.
- Static export scripts (`npm run cv:pdf`, `npm run cv:json`) so downloads work without the API.

**Backend**
- Express 5, Prisma 6, PostgreSQL 16; 27 models, 12 enums, explicit indexes.
- 40+ endpoints across public content, auth, GitHub, career and admin.
- JWT auth with bcrypt(12), 15-minute access tokens, rotating refresh tokens stored hashed, reuse detection that revokes the whole token family, httpOnly secure cookies.
- Optional Clerk session verification via remote JWKS (`jose`), gated by configuration.
- Generic validated admin CRUD for 11 content types, drag-reorder endpoint, audit logging on every mutation.
- GitHub service with caching, pagination, language bytes, public events and graceful seed fallback.
- Analysis service: byte-weighted language shares, specialization inference, nine-signal repository hygiene score, 26-week activity grid, cadence and streaks, profile signal score.
- Deterministic career matcher: curated taxonomy, synonym normalisation, required vs nice-to-have weighting, TF-IDF cosine similarity, seniority inference, gap prioritisation with resources and week estimates, tailored bullets, roadmap generation.
- Optional OpenAI-compatible narrative enhancement that never alters the score.
- pdfkit resume/CV generation, console/Resend/SMTP contact delivery, webhook fan-out, honeypot and rate limiting.
- node-cron GitHub snapshot sync, graceful shutdown, structured pino logging.
- Vitest suite covering tokenisation, keyword weighting, seniority inference, scoring determinism, gap detection, ATS checks, resume exports and GitHub analysis.

**Dashboard**
- Owner console with six tabs: overview, content, messages, match reports, traffic, settings.
- Seeded believable records so it opens populated: messages across statuses, subscribers, 240 analytics events, a job target and a match report.
- Live search (debounced), filter, three sorts, saved views, bulk selection, drag-to-reorder, schema-driven detail drawer, optimistic updates with revert, undo after destructive actions.
- GitHub sync, roadmap-from-gaps generation, CV export operations.

**Infrastructure & docs**
- Multi-stage non-root Dockerfiles for web (Next standalone) and API, compose stack with PostgreSQL healthcheck and optional nginx edge proxy.
- GitHub Actions: CI (lint, typecheck, tests, build, real PostgreSQL migrate + seed + API smoke test, Docker build, audit), release (GHCR images, GitHub release, optional Vercel deploy), CodeQL.
- Dependabot for npm, Actions and Docker; PR template; issue forms.
- Vercel configuration and a full deployment guide with production checklist and runbook.
- Documentation: GitHub research (20+ repos with live star/fork counts and UI/UX, colour, typography, motion, accessibility, conversion, HR and ATS analysis), architecture, design system, component architecture, API design, database schema, environment reference, ATS/recruiter guide, roadmap.
- README, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT, MIT LICENSE.

### Notes

- Seed content is derived from real public GitHub activity for `MingKheng28` (12 repositories). Experience narratives, project descriptions and metrics are editable seed copy, not verified employment history.
- Repository star and fork counts are the real values; the hygiene score publishes every signal it uses.

[1.0.0]: https://github.com/MingKheng28/signal-portfolio/releases/tag/v1.0.0