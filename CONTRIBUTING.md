# Contributing

Thanks for considering a contribution. This is a personal portfolio platform, but it is
built like a product: schema first, contracts second, UI third, tests throughout.

## Setup

```bash
git clone <your-fork> signal && cd signal
cp .env.example .env
npm install
npm run dev:web        # web only, no database needed
# or the full stack:
npm run docker:up && npm run db:push && npm run db:seed && npm run dev
```

Node 24 (`.nvmrc`; 22.12 is the minimum), npm 10+.

## Before you open a PR

```bash
npm run format         # prettier
npm run lint           # eslint (both workspaces)
npm run typecheck      # tsc --noEmit (both workspaces)
npm test               # vitest
npm run build          # production build of both workspaces
```

`npm run verify` runs format check + lint + typecheck + build in one go.

## Ground rules

1. **Content honesty.** Never invent metrics, employers or dates. Seed copy must be
   plausible and clearly editable. Real GitHub numbers stay real.
2. **The site must render with no secrets and no database.** Any change that breaks the
   seed fallback is a regression.
3. **ATS safety is a feature.** Do not introduce multi-column resume layout, text in
   images, or non-standard section headings.
4. **Accessibility is not optional.** Labelled controls, visible focus, AA contrast in
   both themes, `prefers-reduced-motion` respected.
5. **The page never waits for the plants.** Text is in the server HTML. The garden must keep its
   still fallback and its reduced-motion version.
6. **No new dependency without a reason.** Charts are hand-drawn SVG on purpose.
7. **Server data stays on the server.** Client islands own interaction state only.

## Where things live

| Change                             | Location                                                               |
| ---------------------------------- | ---------------------------------------------------------------------- |
| Public content                     | `database/seed/content.json` (or the dashboard)                        |
| A new section                      | `frontend/src/components/sections/` + compose in `app/page.tsx`        |
| Design tokens                      | `frontend/src/app/globals.css` (`@theme` + `:root` / `html.dark` )     |
| UI primitive                       | `frontend/src/components/ui/`                                          |
| Where plants stand on the homepage | `frontend/src/lib/garden/layout.ts`                                    |
| API endpoint                       | `backend/src/routes/` + service in `backend/src/services/`             |
| Data model                         | `backend/prisma/schema.prisma` → `npm run db:migrate`                  |
| Editable resource in the dashboard | `RESOURCES` in `content-manager.tsx` + zod schema in `admin.routes.ts` |
| Matcher behaviour                  | `backend/src/services/matcher.service.ts` + tests in `backend/tests/`  |
| Docs                               | `docs/`                                                                |

## Adding an editable content type

1. Add the Prisma model and migrate.
2. Add a zod schema + registry entry in `backend/src/routes/admin.routes.ts`.
3. Add a `ResourceConfig` entry in `frontend/src/components/dashboard/content-manager.tsx`.
4. Add the collection to `database/seed/content.json`, `backend/src/data/seed.ts` types,
   `frontend/src/content/index.ts` types and `content.service.ts`.
5. Seed it in `backend/prisma/seed.ts`.

## Commit style

Conventional commits, imperative mood, scoped:

```
feat(career): weight nice-to-have keywords below requirements
fix(garden): keep roots below the fold on phones
docs(deployment): add split Vercel + container runbook
test(matcher): cover learning-level skills as gaps
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`.

## Branches

Work on `feat/task-*`, merge into `main`, and release by merging `main` into `release/product`,
which deploys to production. Commands: [docs/deployment.md](docs/deployment.md#branch-flow).

## Pull requests

Use the template. Include:

- the **why**, not just the what;
- before/after screenshots for anything visual, at desktop **and** mobile widths;
- confirmation that dark and light mode, keyboard navigation and reduced motion were checked;
- a CHANGELOG entry for user-visible changes.

Small, reviewable PRs merge faster than large ones.

## Reporting bugs

Open an issue with: route, viewport, theme, steps, expected vs actual, console output.
For security issues, follow [SECURITY.md](../SECURITY.md) instead — do not open a public issue.

## Code of conduct

Participation is covered by [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md).
