# Roadmap

What to build next, in priority order. Each item is a real increment, not a wish.

## Now — 2026 Q4

- [ ] **Replace seed content with verified history.** Employers, dates, titles and metrics
      through the dashboard. This is the single highest-value change before publishing.
- [ ] **Set `GITHUB_TOKEN`** and confirm live analytics (`source: "live"`), then enable the
      6-hour cron sync so snapshots accumulate.
- [ ] **Configure contact delivery** (`MAIL_PROVIDER=resend` + verified sender) and test the
      full path including the webhook.
- [ ] **Deploy**: Vercel for web, container host for the API, managed PostgreSQL.
      Run the production checklist in `docs/deployment.md`.
- [ ] **Lighthouse pass** on `/` and `/resume` at mobile width; target ≥90 performance,
      100 accessibility, 100 best practices, 100 SEO.

## Next — 2027 Q1

- [ ] **Semantic matching.** Add pgvector + embeddings (`AI_EMBEDDING_MODEL`) so the matcher
      can score paraphrased requirements, not just literal taxonomy terms. Keep the
      deterministic score as the explainable baseline.
- [ ] **Resume variants UI.** `ResumeVariant` already exists in the schema; expose create /
      compare / export per target role in the dashboard.
- [ ] **Application tracker.** Extend `JobTarget` with stage, applied date, contact, follow-up
      and outcome; add a kanban view (the `career-ops` pattern).
- [ ] **GitHub contribution graph from the GraphQL API** for a full-year heatmap instead of
      the 26-week public-events window.
- [ ] **Media uploads.** Wire `MediaAsset` + the S3 driver to an upload endpoint and use real
      project screenshots alongside the procedural art.
- [ ] **Sanity studio schema.** Publish `sanity/schemaTypes/siteContent.ts` matching the seed
      shape so the optional CMS path is turnkey.

## Later — 2027 Q2+

- [ ] **i18n routing.** Move from a client dictionary to `next-intl` with `/vi` and `/en`
      route segments, translated long-form content and per-locale metadata.
- [ ] **Full-text search** across posts and case studies (PostgreSQL `tsvector` + trigram).
- [ ] **RSS/Atom feed** for the blog, and JSON Feed for aggregators.
- [ ] **Webmentions / IndieWeb** for cross-site conversation.
- [ ] **OG image per post and per project** using the existing `/api/og` route with params.
- [ ] **E2E suite** (Playwright) covering the golden paths: hero → resume download,
      Career Lab analysis, dashboard CRUD with undo, contact submission, theme + locale switch.
- [ ] **Uptime and error tracking** (Sentry or GlitchTip) with source maps.
- [ ] **Rate-limit store in Redis** so limits hold across multiple API instances.
- [ ] **Read replicas / connection pooling** (PgBouncer) once traffic justifies it.

## Explicitly not planned

- Scroll-hijacking or intro animations that gate content.
- Audio on a recruiter-facing professional site.
- Inflated metrics or fabricated testimonials.
- A client-side global store duplicating server data.
