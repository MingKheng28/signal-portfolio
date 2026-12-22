# Design system

Concept: **a terrarium seen from the mouth down to the roots.** The homepage starts in daylight among large leaves and ends in the dark among stone and moss. The owner builds backends: the part that matters most is below the surface, so that is where the page goes.

| Section    | Layer          | Planting                    | Light      |
| ---------- | -------------- | --------------------------- | ---------- |
| Hero       | Canopy         | anthurium, calathea, sorrel | full       |
| About      | Canopy         | the same, thinning out      | softer     |
| Experience | Trunk, branch  | dry branches, ferns         | gives out  |
| Work       | Fern layer     | ferns, the densest planting | deep green |
| Writing    | Moss           | two moss cushions           | darker     |
| Skills     | Stone and soil | mossy rocks                 | darker     |
| Contact    | Roots          | rock, moss, sorrel          | darkest    |

## 1. Colour

Tokens live in `frontend/src/app/globals.css`. `:root` is daylight. One second set serves dark mode, `.deep-field` and every homepage section from Experience down. Components consume semantic tokens, never raw hex.

| Token          | Light     | Deep      | Use                                   |
| -------------- | --------- | --------- | ------------------------------------- |
| `--bg`         | `#E3ECE5` | `#101F16` | page (misted glass)                   |
| `--surface`    | `#F5F9F5` | `#192E21` | cards                                 |
| `--surface-2`  | `#DBE6DD` | `#213A2A` | inputs, chips, wells                  |
| `--text`       | `#12301F` | `#EDF5ED` | headings, body                        |
| `--text-muted` | `#2F4B3A` | `#C4D6C8` | secondary copy                        |
| `--text-dim`   | `#425A4A` | `#B1C6B6` | labels, captions                      |
| `--line`       | `#C3D2C6` | `#2D4937` | hairlines                             |
| `--accent`     | `#2B6538` | `#9FD0A6` | fern: actions, links, active states   |
| `--petal`      | `#C65D93` | `#E08BB5` | wood sorrel: the single flower colour |
| `--plate`      | `#CFDFD2` | `#35593F` | behind plant renders                  |

On the homepage each section also sets `--ground`. The soil of its planted shelf fades into that colour.

### Fill versus ink

`--success`, `--warning`, `--danger`, `--info`, `--sage`, `--petal` and `--bark` are for fills, borders and drawings. Most fall below 4.5:1 as text. **Text uses the matching `*-ink` token**, which meets WCAG AA on `--bg`, `--surface` and `--surface-2` in both themes.

Status is never colour-only: badges carry text, charts carry direct labels, gaps carry priority words.

### Deep field

`.deep-field` re-points the semantic tokens for content out of the light (the footer, and the nav once it passes a dark section). Buttons, inputs and labels inside it adapt without their own variants.

## 2. Typography

| Role        | Family                         | Weights         | Subsets                      |
| ----------- | ------------------------------ | --------------- | ---------------------------- |
| Display     | Bricolage Grotesque, 88% width | 600/700         | latin, latin-ext, vietnamese |
| Body        | Be Vietnam Pro                 | 400/500/600/700 | latin, latin-ext, vietnamese |
| Mono / code | JetBrains Mono                 | 400/500/700     | latin, vietnamese            |

Be Vietnam Pro is chosen deliberately: the owner is Vietnamese and most portfolio fonts break diacritics.

Scale (fluid):

```
h1 hero      clamp(5.4rem, 15.4vw, 17rem)   tracking -0.022em  leading 0.82  weight 750, 82% width
h1 page      clamp(2.3rem, 5.4vw, 3.6rem)   tracking -0.02em   leading 1.04  weight 700
h2 section   clamp(2.7rem, 6.2vw, 4.8rem)   tracking -0.02em   leading 1     weight 700
h3 card      17–20px                        weight 600
body         15–16.5px                      leading 1.75
small        12.5–13.5px                    leading 1.6
mono-label   12.5px Be Vietnam Pro 500      (name is historical)
kicker       15px Be Vietnam Pro 600        sage-ink, sentence case; on the homepage it names the layer
```

## 3. Space, shape, elevation

- Container: `max-w-[1120px]` for reading pages, 1080px on the homepage so the plants keep the margins (`--page-width`), `1240px` for the nav, Career Lab and dashboard. Gutters `16 / 24px`.
- Section rhythm: `py-20 sm:py-28` (`dense`: `py-16 sm:py-20`). On the homepage the planted shelves set it, as shares of `--ledge-height`.
- Radii: 3 / 5 / 8 / 12 / 18px, plus `--radius-leaf` (`16px 16px 16px 4px`) for buttons, cards and stat tiles.
- Elevation: `--shadow-instrument` at rest, `--shadow-lift` raised. Shadows are green-tinted and soft, never black.
- Borders are always `--line` / `--line-strong`, never default gray.

## 4. Motion

| Pattern       | Spec                                                                           |
| ------------- | ------------------------------------------------------------------------------ |
| Opening       | leaves light up, hold 1.5s, part over 1.6s from the centre out; once a session |
| Wind          | CSS, about 1.2 degrees either way over 5.5 to 8s, each plant out of step       |
| Touch         | damped spring, 15 degrees at most, settles in roughly 2s                       |
| Load entrance | `.rise-solid`, y 16→0, 0.7s expo-out                                           |
| Reveal        | opacity 0→1, y 20→0, 0.7s expo-out, once, margin -60px                         |
| Card hover    | the plant leans from its root, as if brushed                                   |
| Nav indicator | underline, `layoutId` spring 380/32                                            |
| Progress bars | width transition 0.7s expo-out                                                 |
| Score ring    | stroke-dashoffset 1.1s expo-out                                                |

With reduced motion the garden stands still and the opening is skipped. `prefers-reduced-motion: reduce` removes every CSS animation and shows `[data-reveal]` content at once. Framer Motion runs with `reducedMotion="user"`.

## 5. Components

Primitives live in `components/ui` (shadcn-style, Radix under the hood):

- `Button` — 6 variants × 5 sizes, `asChild` via Radix Slot, mono variant for instrument labels.
- `Card / CardHeader / CardTitle / CardBody / CardFooter` — panel surface with hairline dividers.
- `Badge` — 9 tones, always text-bearing.
- `Progress` — ARIA progressbar, flat garden fill.
- `StatTile` — label / value / hint with a small leaf marker in the tone colour.
- `Input / Textarea / Label / Field` — `Field` wires `aria-describedby` and `role="alert"` automatically.
- `Toggle / Tabs / Select / Tooltip / Dialog` — Radix, restyled to the palette, custom scrollbars.
- `Section / Reveal` — section chrome with a kicker and optional aside. Sections have no per-section hue.
- `Wordmark` (`ui/botanical`) — the logo. Size it with a height class; `--wordmark-leaf` overrides the leaf colour.
- Charts: `LanguageDonut / BarChart / RadarChart / ActivityHeatmap / Sparkline / ScoreRing` — hand-drawn SVG, no chart dependency.
- `PlantPhoto` (`ui/botanical`) — a cut-out render. `plantFor(project.order)` picks one per project.
- Chart hues: `--chart-1..6` in fixed order, checked for colour-blind separation. A language keeps its slot; anything else is "Other". Even slots are hatched, and every value is printed.

### Scrollbars

Every scroll region uses a 10px sage thumb on a misted track; hover deepens to fern. `.no-scrollbar` is used only for horizontal tab strips.

## 6. The plants and the mark

- **No drawn plants.** Every plant is a scan: shipped as cut-out photographs. Sources are in `frontend/public/garden/CREDITS.md`.
- Roots never show in mid-air. They sit outside the viewport, below the fold, or inside moss.
- Plants frame the text and never cover it. On phones they appear in the first screen and on the shelves between sections.
- The light falls with depth: plants get darker from section to section.
- **The logo** is a wordmark: MINH KHANG, condensed, with the arms of the K drawn as two leaves. Outlines are in `lib/wordmark.ts` and `public/brand/`. The browser icon (`app/icon.svg`) is MK in the same drawing.
- **The portrait** sits in a square-cut dark plate with the name below it. Foliage stays behind the plate, dark, with no flowers.
- `/api/og` places the same planting on the social cards.

## 7. Iconography

`lucide-react`, stroke 1.5–2.4, sized 12–20px. Icons never carry meaning alone — every icon-only control has an `aria-label` and a tooltip.

## 8. Sound

Deliberately silent. A recruiter-facing professional site opened in an office should not make noise; there is no interaction here whose meaning depends on audio. No audio assets are shipped.
