# Component architecture

## Tree

```
app/layout.tsx                     RSC · fonts, metadata, JSON-LD, Providers, Nav, Footer
└── Providers                      client · ThemeProvider → LocaleProvider → MotionConfig → Toaster
    └── ClerkRoot                  client · mounts ClerkProvider only when a key exists
    ├── SiteNav                    client · fixed, scroll state, section observer, mobile drawer
    ├── main
    │   └── page.tsx               RSC · getContent once, composes seven sections
    │       ├── Garden             client · wraps the sections, opening, touch
    │       │   └── Ledge, Wall, Plant   scenery inside each section
    │       ├── Hero               client · planted opening scene, name, role, actions
    │       ├── About              client · bio, stats, portrait, values, "now" with certifications
    │       ├── ExperienceSection  client · timeline + education
    │       ├── Work               client · tag filter, sort, ProjectCard grid
    │       ├── Writing            client · JournalEntry list
    │       ├── Skills             client · soil layers with level dots
    │       └── Contact            client · react-hook-form + zod, honeypot, mailto fallback, CV band
    └── SiteFooter                 client · nav, socials, colophon, newsletter
```

## Route-level components

| Route          | Component                        | Notes                                                           |
| -------------- | -------------------------------- | --------------------------------------------------------------- |
| `/work`        | `Work` (no limit)                | Full grid with filters                                          |
| `/work/[slug]` | case study page                  | problem/approach/outcome, architecture layers, surface to data  |
| `/blog`        | `PostList`                       | Search across title/excerpt/tags/body, category filter, 3 sorts |
| `/blog/[slug]` | post page                        | react-markdown + remark-gfm, heading TOC, author block, related |
| `/resume`      | `ResumeDocument`                 | Full ATS document + 8 checks + 4 exports                        |
| `/github`      | `GithubSection`                  | Charts, repository table, live refresh                          |
| `/roadmap`     | `Roadmap`, `Goals`, `OpenSource` | Moved off the homepage                                          |
| `/career-lab`  | `CareerLab`                      | Input panel + 6 result tabs + offline estimator                 |
| `/dashboard`   | `Dashboard`                      | Auth gate → 6 tabs                                              |

## Dashboard internals

```
Dashboard
├── useSession / ClerkSessionBridge   token source (local JWT or Clerk)
├── SignIn | ClerkSignIn              gate
├── DashboardHeader                   identity + refresh + sign out
└── Tabs
    ├── overview   StatTile ×4 · Sparkline + BarChart traffic · GitHub signal · recent messages/reports
    ├── content    Select(resource) → ContentManager
    │              ├── search (debounced) · sort · saved views (localStorage)
    │              ├── bulk selection bar · delete with undo toast
    │              ├── table: drag handle (HTML5 DnD → /reorder), cells by kind
    │              └── Dialog drawer: schema-driven form, optimistic PATCH with revert
    ├── messages   filter by status · optimistic status change · mailto reply
    ├── reports    score cards · delete with undo · "add gaps to roadmap"
    ├── traffic    events/visitors/subscribers · top paths
    └── settings   account · sync GitHub · roadmap generation · CV export
```

`RESOURCES` in `content-manager.tsx` is the single registry describing each editable
model: title field, table columns (with render kinds) and form fields (text, textarea,
number, date, select, list, boolean). Adding a new editable entity means adding one
entry here and one zod schema in `backend/src/routes/admin.routes.ts`.

## UI primitives (`components/ui`)

| File               | Exports                                                                                                   | Built on                           |
| ------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `button.tsx`       | `Button`, `buttonVariants`                                                                                | cva + Radix Slot                   |
| `card.tsx`         | `Card`, `CardHeader`, `CardTitle`, `CardBody`, `CardFooter`, `Badge`, `Progress`, `Separator`, `StatTile` | —                                  |
| `input.tsx`        | `Input`, `Textarea`, `Label`, `Field`                                                                     | Radix Label                        |
| `controls.tsx`     | `Toggle`, `Tabs*`, `Tooltip`, `Dialog`, `Select`                                                          | Radix primitives                   |
| `section.tsx`      | `Section`, `Reveal`                                                                                       | Framer Motion                      |
| `charts.tsx`       | `LanguageDonut`, `BarChart`, `RadarChart`, `ActivityHeatmap`, `Sparkline`, `ScoreRing`                    | hand-drawn SVG                     |
| `botanical.tsx`    | `Wordmark`, `PlantPhoto`                                                                                  | `lib/wordmark.ts`, `lib/plants.ts` |
| `print-button.tsx` | `PrintButton`                                                                                             | —                                  |

Conventions:

- Server-safe components take data as props; client components own only interaction state.
- No component fetches on its own except `GithubSection`'s explicit refresh action.
- Every icon-only control has `aria-label`; every destructive action has an undo path.
- Charts never rely on colour alone — each carries a direct label or title.

## State ownership

| State         | Owner            | Persistence                                           |
| ------------- | ---------------- | ----------------------------------------------------- |
| Theme         | `next-themes`    | localStorage `signal-theme`                           |
| Locale        | `LocaleProvider` | localStorage `signal-locale`                          |
| Consent       | `ConsentBanner`  | localStorage `signal-consent`                         |
| Scene params  | `HeroScene`      | localStorage `signal-scene`                           |
| Analytics IDs | `analytics.tsx`  | localStorage + sessionStorage                         |
| Session token | `useSession`     | localStorage `signal-token` + httpOnly refresh cookie |
| Saved views   | `useSavedViews`  | localStorage `signal-views-<resource>`                |
| Content       | server (RSC)     | PostgreSQL / Sanity / seed                            |

No global client store: server data stays on the server, and each island owns its own
interaction state. This avoids hydration mismatches and duplicate sources of truth.
