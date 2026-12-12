# Design system — SIGNAL

Concept: **an engineering telemetry console.** The subject is backend systems, real-time messaging and identity — so the visual language is instrumentation: phosphor traces on graphite, warm blueprint paper in light mode, mono labels, hairline rules, and data drawn as signals rather than decoration.

## 1. Colour

Eight hues derived from the subject. The dominant family carries the largest fields; accents are full-chroma instruments.

### Dominant — phosphor signal

| Token            | Hex                   | Use                                      |
| ---------------- | --------------------- | ---------------------------------------- |
| `signal-300`     | `#67E8F9`             | highlights, active traces                |
| `signal-400`     | `#22D3EE`             | primary accent, dark mode                |
| `signal-500`     | `#06B6D4`             | fills, chart primary                     |
| `signal-600`     | `#0891B2`             | gradients                                |
| `signal-700`     | `#0E7490`             | primary accent, light mode; resume rules |
| `signal-800/900` | `#155E75` / `#164E63` | deep fills                               |

### Instrument accents

| Token            | Hex                   | Semantic role                       |
| ---------------- | --------------------- | ----------------------------------- |
| `flux-400/500`   | `#60A5FA` / `#3B82F6` | information, experience section     |
| `pulse-400/500`  | `#F472B6` / `#EC4899` | real-time, writing, long-term goals |
| `forge-400/500`  | `#FBBF24` / `#F59E0B` | warning, resume, certifications     |
| `verify-400/500` | `#A3E635` / `#84CC16` | success, skills, open source        |
| `data-400/500`   | `#A78BFA` / `#8B5CF6` | work, roadmap, mid-term goals       |
| `alert-400/500`  | `#F87171` / `#EF4444` | danger, security, critical gaps     |

### Neutrals

Cool graphite (dark panel): `ink-950 #05080C` → `ink-50 #EEF3F8`.
Warm paper (light mode): `paper-50 #FBFAF7` → `paper-900 #17150F`.

### Semantic surface tokens

Swapped by `html.light`, consumed everywhere instead of raw hex:

```
--bg --bg-elevated --surface --surface-2 --overlay --scrim
--line --line-strong
--text --text-muted --text-dim --text-faint
--accent --accent-strong --accent-ink
--success --warning --danger --info
--grid-line --glow
```

Contrast: body text on `--bg` exceeds 7:1 in both themes; muted text exceeds 4.5:1; accent-on-ink buttons exceed 4.5:1. Status is never colour-only — badges carry text, charts carry direct labels, gaps carry priority words.

### Chart palette

Six to eight separable hues, ordered by luminance so they survive greyscale: cyan, blue, violet, magenta, amber, lime, red, slate. Every slice is directly labelled with name and value.

## 2. Typography

| Role             | Family         | Weights         | Subsets                      |
| ---------------- | -------------- | --------------- | ---------------------------- |
| Display          | Space Grotesk  | 500/600/700     | latin, latin-ext, vietnamese |
| Body             | Be Vietnam Pro | 400/500/600/700 | latin, latin-ext, vietnamese |
| Mono / telemetry | JetBrains Mono | 400/500/700     | latin, vietnamese            |

Be Vietnam Pro is chosen deliberately: the owner is Vietnamese and most portfolio fonts break diacritics.

Scale (fluid):

```
h1 hero      clamp(2.9rem, 7.4vw, 5.4rem)   tracking -0.045em  leading 0.94
h1 page      clamp(2.1rem, 5vw, 3.4rem)     tracking -0.035em  leading 1.03
h2 section   clamp(1.9rem, 4.2vw, 3.1rem)   tracking -0.03em   leading 1.05
h3 card      17–20px                        tracking -0.02em
body         15–16.5px                      leading 1.75
small        12.5–13.5px                    leading 1.6
mono-label   10.5–11px                      tracking 0.16em   uppercase
```

## 3. Space, shape, elevation

- Container: `max-w-[1400px]`, gutters `16 / 24 / 40px`.
- Section rhythm: `py-20 sm:py-24`, header rule + `pt-9` body.
- Radii: 3 / 5 / 8 / 12 / 18px — small radii for instruments, larger for panels. Never pill-shaped cards.
- Elevation: `--shadow-instrument` (inset hairline + deep drop) in dark; soft paper shadow in light. Hover lift is `-translate-y-1` plus an accent-tinted glow.
- Borders are always `--line` / `--line-strong`, never default gray.

## 4. Motion

| Pattern         | Spec                                                                                  |
| --------------- | ------------------------------------------------------------------------------------- |
| Reveal          | opacity 0→1, y 22→0, 0.62s, `cubic-bezier(0.16,1,0.3,1)`, viewport once, margin -70px |
| Stagger         | ≤0.07s per item, capped                                                               |
| Hover lift      | spring stiffness 300, damping 24                                                      |
| Nav indicator   | `layoutId` spring 380/32                                                              |
| Scroll parallax | hero text only, y 0→90 over the section                                               |
| Progress bars   | width transition 0.7s expo-out                                                        |
| Score ring      | stroke-dashoffset 1.1s expo-out                                                       |
| Marquee         | 42s linear, pauses on hover                                                           |
| Ambient         | aurora drift 26s, grain 8s steps(10), status blip 2.4s                                |

`prefers-reduced-motion: reduce` collapses every duration to 0.001ms and disables camera drift and packet motion. Framer Motion runs with `reducedMotion="user"`.

## 5. Components

Primitives live in `components/ui` (shadcn-style, Radix under the hood):

- `Button` — 6 variants × 5 sizes, `asChild` via Radix Slot, mono variant for instrument labels.
- `Card / CardHeader / CardTitle / CardBody / CardFooter` — panel surface with hairline dividers.
- `Badge` — 9 tones, always text-bearing.
- `Progress` — ARIA progressbar, gradient fill, accent glow.
- `StatTile` — label / value / hint with a hue-coded top rule.
- `Input / Textarea / Label / Field` — `Field` wires `aria-describedby` and `role="alert"` automatically.
- `Slider / Toggle / Tabs / Select / Tooltip / Dialog` — Radix, restyled to the palette, custom scrollbars.
- `Section / Reveal / Stagger / Marquee` — section chrome with kicker, hue tone and optional aside.
- Charts: `DonutChart / BarChart / RadarChart / ActivityHeatmap / Sparkline / ScoreRing` — hand-drawn SVG, no chart dependency.
- `ProjectArt` — deterministic procedural SVG schematic per project (seeded by slug), so no stock images and no missing assets.

### Scrollbars

Every scroll region uses the artifact's own scrollbar: 10px, track `--bg-elevated` with a hairline, thumb a cyan→graphite gradient with a 2px track-coloured border, hover brightens to the accent. `.no-scrollbar` is used only for horizontal tab strips.

## 6. The 3D scene

`components/three/constellation.tsx`

- Five clusters named for the owner's domains: Identity, Realtime, Commerce, Data, Interface.
- Instanced icosahedra (one draw call), per-instance colour, per-frame pulse.
- Edges as a single `LineSegments` with vertex colours and additive blending.
- Packets as a second instanced mesh travelling the edges.
- Dust as `Points` with additive blending, slow rotation.
- Lighting: coloured key + rim + fill, a central point light, and a **baked** `Environment` built from `Lightformer`s (resolution 128, `frames={1}`) — no network HDR, no per-frame recomputation.
- Atmosphere: `fogExp2`, bloom (mipmap blur), vignette, film noise, optional depth of field.
- Controls: damped `OrbitControls`, drag to orbit, wheel to zoom, distance clamped 5–30.
- Performance: `dpr={[1, quality]}` capped at 2, one rAF loop via R3F, memoised geometry, disposed on unmount, `frustumCulled={false}` only where bounds are dynamic.
- Fallback: procedural SVG poster when WebGL is missing or `NEXT_PUBLIC_ENABLE_3D=false`.

### Permanent control console

Always visible (collapsible but never hidden in a modal), 15 live controls:

| Control                        | Range           | Effect                                        |
| ------------------------------ | --------------- | --------------------------------------------- |
| Nodes                          | 24–220          | instance count, rebuilds graph                |
| Link density                   | 0–1             | edge distance threshold                       |
| Spin                           | 0–2             | group rotation speed                          |
| Packet speed                   | 0–3             | traffic animation rate                        |
| Bloom                          | 0–2.5           | glow intensity                                |
| Fog depth                      | 0–0.09          | atmospheric falloff                           |
| Dust                           | 0–2600          | particle count                                |
| Camera distance                | 6–26            | rig target distance                           |
| Palette                        | 5 options       | signal / forge / spectrum / blueprint / ember |
| Render quality                 | 1.0 / 1.6 / 2.0 | device pixel ratio cap                        |
| Wireframe                      | toggle          | node material mode                            |
| Blueprint grid                 | toggle          | infinite ground grid                          |
| Depth of field                 | toggle          | bokeh pass                                    |
| Camera drift                   | toggle          | slow autonomous motion                        |
| Reset / Randomize / Export PNG | buttons         | defaults, seeded variation, canvas capture    |

State persists to `localStorage` (`signal-scene`), so a visitor's configuration survives reload. An FPS readout and node count are always on screen.

## 7. Iconography

`lucide-react`, stroke 1.5–2.4, sized 12–20px. Icons never carry meaning alone — every icon-only control has an `aria-label` and a tooltip.

## 8. Sound

Deliberately silent. A recruiter-facing professional site opened in an office should not make noise; there is no interaction here whose meaning depends on audio. No audio assets are shipped.
