# ATS & recruiter guide

Two audiences read this portfolio: a human for ~40 seconds and a parser for ~40 milliseconds.
Both are served from one content model, with different renders.

## The recruiter path

What a recruiter needs, in order:

1. **Who** — name, visible in the first viewport, not behind an animation.
2. **What** — current role and seniority signal.
3. **Proof** — systems with problems and outcomes, not screenshots.
4. **Match** — stack vocabulary that mirrors the posting.
5. **Availability** — explicit, current.
6. **Contact** — one click, always reachable.

How this site answers each:

| Need         | Implementation                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------- |
| Who          | `h1` with the name across the first screen, in the server HTML                                    |
| What         | Headline + role line + years of experience + employment-type badges on each role                  |
| Proof        | 10 case studies with problem → approach → outcome, architecture ladders, repository links         |
| Match        | Skills carry proficiency **and the repositories that evidence them**; Career Lab scores a real JD |
| Availability | Live status pill in the hero, `availability` field in the profile model                           |
| Contact      | Fixed nav resume button, hero contact CTA, `/contact` section, mailto fallback, copy-email button |

The plants are ordinary images around the text, so they never block reading. The opening
plays once per session and any key, click or scroll skips it. The page needs no WebGL, and without
JavaScript it is complete, with the plants standing still.

## The ATS path

`/resume` and the exports are a **different render of the same data**, optimised for parsers:

- Single column. No layout tables, no text boxes, no multi-column CSS.
- Standard headings: `SUMMARY`, `SKILLS`, `EXPERIENCE`, `PROJECTS`, `EDUCATION`, `AWARDS AND CERTIFICATIONS`, `LANGUAGES`.
- The PDF and text exports are written in plain Latin letters ("Vy Nguyen Minh Khang"): the standard PDF fonts have no Vietnamese ones, and older parsers garble them. The site and JSON Resume keep the marks.
- Skills marked `LEARNING` are listed apart, under "Familiar with".
- Real, selectable text. Nothing meaningful inside images, canvas or SVG.
- Contact details in the document body — not in a PDF header/footer, which many parsers drop.
- Reverse-chronological experience with unambiguous `Mon YYYY – Mon YYYY` dates.
- Icons never carry meaning; bullets are real characters.
- Four formats: designed PDF, full CV PDF, plain `.txt`, JSON Resume v1.0.0.

### The eight automated checks

Run server-side against the plain-text export and shown on `/resume` and in every Career Lab report:

| Check                           | Rule                                                  |
| ------------------------------- | ----------------------------------------------------- |
| Contact email in body text      | Regex finds a parsable address                        |
| Profile link or phone           | GitHub/LinkedIn URL or phone number present           |
| Standard section headings       | ≥3 of experience/education/skills                     |
| Unambiguous dates               | Four-digit years present                              |
| Keyword coverage ≥60%           | Share of detected JD keywords appearing in the resume |
| Length 350–1200 words           | Parser-friendly density                               |
| Achievement bullets ≥6          | Real bullet lines, not paragraphs                     |
| Single-column plain text export | The `.txt` strips all layout by construction          |

### Keyword strategy

ATS parsers match literal strings, not intent. The matcher normalises synonyms
(`nodejs → node.js`, `postgres → postgresql`, `k8s → kubernetes`) when **scoring**, but the
resume itself should mirror the employer's exact spelling. The Career Lab's suggestions say
so explicitly, and the tailored bullets inject the matched terms into your real experience lines.

Skills marked `LEARNING` are deliberately treated as **gaps, not matches** — claiming a skill
you are still learning is the fastest way to fail a technical screen.

## HR perspective

Beyond parsing, HR and hiring managers look for:

- **Date coherence.** No overlapping unexplained roles; durations computed and displayed.
- **Seniority evidence.** Ownership signals: architecture decisions, concurrency strategy,
  incident-style writing, mentoring goals. The Career Lab flags when a posting reads senior
  and your profile lacks those signals.
- **Stability and direction.** A public roadmap with quarters and definitions of done reads
  as intentional growth, not drift.
- **Communication.** Long-form writing with correct technical detail is the strongest
  proxy for how someone will write in a design doc.
- **Honesty.** Real star counts (currently 0), a hygiene score that publishes every signal,
  and seed content clearly marked as editable. Inflated metrics are a interview-stage liability.

## Print behaviour

`@media print` removes nav, footer, aurora, grain and all panels' shadows/borders, forces
black-on-white, avoids breaking inside a role block, and sets A4 with 14mm margins. The
resume document is rendered twice in the DOM — once for screen inside a scroll frame, once
inside `hidden print:block` — so printing produces the clean document, not the website chrome.

## Before you send an application

1. Open `/career-lab`, paste the real posting, press **Analyze match**.
2. Read the gaps. Close the critical ones or address them honestly in the cover letter.
3. Apply the tailored bullets to the matching roles in the dashboard.
4. Export `.txt` and paste it into the employer's ATS preview; fix anything that reflows badly.
5. Export the PDF for the human reader, and keep the `/resume` URL for the email signature.
