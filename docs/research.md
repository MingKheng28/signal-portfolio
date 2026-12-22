# GitHub portfolio research

Researched 2026-12-12 via the GitHub search API, sorted by stars. Every figure below is the live value at research time.

## 1. The landscape

### Developer portfolios & templates

| Repository | ★ | Forks | Stack | What it teaches |
| --- | --- | --- | --- | --- |
| [emmabostian/developer-portfolios](https://github.com/emmabostian/developer-portfolios) | 27,988 | 5,487 | list | The canonical inspiration list. Most entries are single-page, project-first, contact-obvious. |
| [cobiwave/simplefolio](https://github.com/cobiwave/simplefolio) | 14,238 | 6,074 | SCSS/Parcel | Restraint wins: hero → about → projects → contact. No 3D, no blog, still one of the most forked portfolios ever. |
| [adrianhajdin/project_3D_developer_portfolio](https://github.com/adrianhajdin/project_3D_developer_portfolio) | 7,142 | 1,692 | React/Three | The reference for a 3D hero. Also the reference for its cost: heavy bundle, motion sickness risk, text buried under canvas. |
| [saadpasta/developerFolio](https://github.com/saadpasta/developerFolio) | 6,675 | 3,882 | React | Config-driven content (`portfolio.js`) — the pattern this repo extends into a database + dashboard. |
| [Evavic44/portfolio-ideas](https://github.com/Evavic44/portfolio-ideas) | 6,453 | 972 | list | Curation of ideas; confirms recruiters reward a clear niche over generic "I do everything". |
| [RyanFitzgerald/devportfolio](https://github.com/RyanFitzgerald/devportfolio) | 5,005 | 4,153 | Astro/Tailwind | Timeline + skills bars. Astro migration shows the industry moving to less client JS. |
| [ashutosh1919/masterPortfolio](https://github.com/ashutosh1919/masterPortfolio) | 4,226 | 1,714 | React | GitHub-driven content (issues/PRs pulled live) — early version of the analytics idea. |
| [rammcodes/Dopefolio](https://github.com/rammcodes/Dopefolio) | 3,763 | 871 | HTML/SASS | Case-study-per-project structure. Each project gets problem → solution → outcome, not a screenshot. |
| [HamishMW/portfolio](https://github.com/HamishMW/portfolio) | 3,584 | 730 | React/Remix/Three | The best art direction in the set: cyberpunk palette, disciplined motion, 3D as accent not gate. |

### 3D / interactive

| Repository | ★ | Forks | Note |
| --- | --- | --- | --- |
| [fireship-io/threejs-scroll-animation-demo](https://github.com/fireship-io/threejs-scroll-animation-demo) | 1,687 | 684 | Scroll-driven camera. Cheap to build, expensive to read — text competes with motion. |
| [adrianhajdin/3D_portfolio](https://github.com/adrianhajdin/3D_portfolio) | 1,362 | 314 | R3F + Tailwind, floating island. Playful, but the interaction is decorative. |
| [MoncyDev/Portfolio-Website](https://github.com/MoncyDev/Portfolio-Website) | 1,219 | 497 | GSAP + Three. Strong motion craft; weak information hierarchy. |
| [adrianhajdin/threejs-portfolio](https://github.com/adrianhajdin/threejs-portfolio) | 1,038 | 234 | drei-heavy. Good component patterns for R3F. |
| [ladunjexa/reactjs18-3d-portfolio](https://github.com/ladunjexa/reactjs18-3d-portfolio) | 801 | 277 | TypeScript + Framer Motion + Three, the closest stack match to this repo. |
| [ITomPoland/portfolio-itom](https://github.com/ITomPoland/portfolio-itom) | 510 | 101 | Advanced WebGL architecture; shows what "premium 3D" costs in engineering. |
| [codebucks27/Next.js-Creative-Portfolio-Website](https://github.com/codebucks27/Next.js-Creative-Portfolio-Website) | 401 | 117 | Next.js + Three + Tailwind; confirms App Router is viable for 3D portfolios. |
| [sanidhyy/3d-portfolio](https://github.com/sanidhyy/3d-portfolio) | 302 | 75 | Clean TS structure, Resend contact form. |

### Resume / CV / ATS

| Repository | ★ | Forks | Note |
| --- | --- | --- | --- |
| [reactive-resume/reactive-resume](https://github.com/reactive-resume/reactive-resume) | 46,573 | 5,022 | The gold standard: privacy-first, portable, self-hosted, many templates. Proves resume-as-data is the right model. |
| [srbhr/Resume-Matcher](https://github.com/srbhr/Resume-Matcher) | 29,582 | 5,178 | JD ↔ resume similarity with embeddings + ATS scoring. Direct ancestor of the Career Lab matcher. |
| [xitanggg/open-resume](https://github.com/xitanggg/open-resume) | 9,015 | 1,047 | Builder **and parser**. The parser half is what most portfolios ignore. |
| [jsonresume/resume-cli](https://github.com/jsonresume/resume-cli) | 4,701 | 390 | JSON Resume schema — the interoperability format this repo exports. |
| [jsonresume/resume-schema](https://github.com/jsonresume/resume-schema) | 2,386 | 291 | The schema itself. |
| [welovedevs/react-ultimate-resume](https://github.com/welovedevs/react-ultimate-resume) | 2,142 | 582 | React + JSON Resume; playful but ATS-hostile (icons, columns). |
| [WebPraktikos/universal-resume](https://github.com/WebPraktikos/universal-resume) | 1,807 | 205 | Print-first A4/Letter HTML resume. The correct reference for ATS-safe layout. |
| [LingyiChen-AI/JadeAI](https://github.com/LingyiChen-AI/JadeAI) | 2,039 | 224 | Local-first AI resume builder with JD match and ATS scoring, 50+ templates. |

### AI career intelligence — the repo from the video

| Repository | ★ | Forks | Note |
| --- | --- | --- | --- |
| [career-ops-hq/career-ops](https://github.com/career-ops-hq/career-ops) | **88,070** | 16,026 | Open-source AI job-search agent: scans job boards, **scores each job 1–5 against your CV before you apply**, tailors an ATS-friendly resume and cover letter, interview prep, application tracker. Runs locally in AI CLIs. This is almost certainly the project remembered from the video. |

The mechanism described in the request — *follow the GitHub account, understand the specialisation and the owner, research companies and trends, then improve the odds when applying* — is exactly `career-ops` + `Resume-Matcher` + `masterPortfolio` combined. This site implements that loop as a first-class product surface rather than a CLI script.

---

## 2. Analysis

### UI/UX

**What the top repos do well**
- One-screen identity: name, role, one value sentence, two actions. `simplefolio` and `devportfolio` are ruthless about this.
- Project-first ordering. Recruiters scroll to work before about.
- Case studies with problem → approach → outcome (`Dopefolio`), not galleries.

**What they do badly**
- 3D heroes that block content (`project_3D_developer_portfolio`): the canvas loads before the text is readable, and on mobile the frame rate collapses.
- Navigation that disappears on scroll, so the primary action is unreachable mid-page.
- Contact buried at the bottom with no persistent route to it.
- Dark-only designs with no light option — bad for print, bad for bright rooms, bad for ATS screenshots.

**Decisions taken here**
- Asymmetric split hero: identity and CTAs on the left, 3D on the right. Text is never gated by WebGL.
- Fixed nav with current-section state, scroll progress, and a permanently reachable resume button.
- Every section has a dedicated route as well as an anchor, so a recruiter can be sent a link to exactly one thing.
- Fallback poster when WebGL is unavailable or motion is reduced.

### Colour system

Observed patterns: dark navy/charcoal + one neon accent dominates the 3D category; warm paper + ink dominates the resume category. Both are usually single-accent and flat.

This site derives its palette from the subject — telemetry and instrumentation:
- **Phosphor cyan** (`#22D3EE` → `#0E7490`) as the dominant family, carrying the largest fields.
- Full-chroma instrument accents: electric blue `#3B82F6`, hot magenta `#EC4899`, amber `#F59E0B`, acid lime `#84CC16`, true red `#EF4444`, violet `#8B5CF6`.
- Semantic tones mapped to those hues: success = lime, warning = amber, danger = red, information = blue.
- Cool graphite neutrals for the dark panel (`#05080C` … `#EEF3F8`), warm paper neutrals for light (`#FBFAF7` … `#17150F`).
- Charts use 6–8 hues separated by luminance and direct labels, never colour alone.

### Typography

Common choices: Inter/Poppins everywhere, mono for accents. Vietnamese diacritics are frequently broken by subsetted fonts.

This site: **Space Grotesk** (display, technical geometry), **Be Vietnam Pro** (body — designed for Vietnamese, full diacritic coverage), **JetBrains Mono** (telemetry, labels, data). All loaded with `latin`, `latin-ext` and `vietnamese` subsets via `next/font/google`, self-hosted at build time. Scale is fluid (`clamp`) with tight display tracking (-0.045em) and relaxed body leading (1.75).

### Motion design

The 3D category over-animates: everything fades, slides and parallaxes at once. The resume category under-animates: nothing responds.

This site: expo-out (`cubic-bezier(0.16,1,0.3,1)`) reveals at 0.55–0.75s, staggered ≤0.07s, spring hover lifts, sticky columns, scroll parallax on the hero only, hue shift per section. One rAF loop drives the 3D. `prefers-reduced-motion` disables all of it, including camera drift.

### Accessibility

Audit of the popular templates: missing landmarks, icon-only buttons without labels, focus rings removed, contrast failures on neon-on-dark, canvas with no text alternative.

This site: skip link, semantic landmarks, `aria-current` on nav, labelled icon buttons, visible focus rings everywhere, AA-contrast text pairs in both themes, `role="img"` + `aria-label` on every chart and the 3D poster, progress bars with ARIA values, form errors wired via `aria-describedby` + `role="alert"`, honeypot instead of CAPTCHA, full keyboard operation of the dashboard.

### Conversion rate

Recruiter conversion = *see role → see proof → contact*. The templates that convert best put a resume download and a contact route in the first viewport and keep them reachable. this site does both, plus a one-click ATS `.txt` for the parser path and a Career Lab for the owner's own conversion (application → interview).

### Recruiter experience & HR perspective

A recruiter spends ~40 seconds. They need: current role, seniority signal, stack match, evidence, availability, contact. They do not need an intro animation.

This site's first viewport answers all six. Availability is a live pill. Experience is reverse-chronological with dates and duration. Skills are self-assessed **with repository evidence attached**, which is more credible than a percentage alone. Testimonials and open-source contributions are present but not loud.

HR additionally needs: unambiguous dates, standard section names, no graphics carrying meaning, a printable document, and a plain-text version for the ATS. All four are implemented and checked automatically.

### ATS resume compatibility

Rules extracted from `universal-resume`, `open-resume`'s parser and `Resume-Matcher`:

1. Single column. No layout tables. No text boxes.
2. Standard headings: Summary, Skills, Experience, Education, Projects, Certifications, Languages.
3. Selectable text — never text inside images or canvas.
4. Contact details in the body, not in a PDF header/footer.
5. Reverse-chronological experience, `Mon YYYY – Mon YYYY` or `YYYY`.
6. Literal keyword matching: mirror the posting's vocabulary (`Node.js`, not `NodeJS`).
7. Provide `.txt` and JSON Resume exports; parsers differ.
8. 350–1200 words, ≥6 achievement bullets.

This site encodes these as eight automated checks surfaced on `/resume` and inside every Career Lab report.

---

## 3. What was deliberately not copied

- **Scroll-hijacking.** It breaks anchor links, keyboard navigation and recruiter patience.
- **3D as a gate.** The scene is an accent with a permanent control console, never a loading screen.
- **Fake metrics.** Stars and forks show real values (currently 0 across 12 public repos). The hygiene score publishes every signal it uses.
- **Single-accent flat dark.** The palette is polychrome and semantic, so status is readable without colour alone.
- **Content locked in code.** Everything editable lives in one JSON model, a database, and a dashboard.