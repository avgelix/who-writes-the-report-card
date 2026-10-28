# Who writes the Nation's Report Card?

A scrollytelling explainer about how the National Assessment of Educational Progress (NAEP), known as "the Nation's Report Card," gets written. It is told in the second person: **you are a nine-year-old** in a classroom on test day, and each act shows a decision made about you. Someone chooses which subjects are tested, which students take the test, which boxes on your file get filled in and by whom, where "proficient" starts, which groups get compared, and when a difference is too uncertain or a group too small to report.

The readers it was made for are members of the public. All the decisions the story shows are real and documented, and it does not suggest they were made carelessly, but makes them visible so a reader can ask who made them.

> This is an independent design prototype. It is **not** an official product of NCES, the National Assessment Governing Board, or the U.S. Department of Education, and it does not use their branding.

## What the reader does

The piece also collects a little input from the reader, with some friction. At three points it asks you to commit before it shows you the answer:

| Act | You are asked to… | Then you see… |
|---|---|---|
| 1. Subjects | pick up to five subjects you'd test | how often each subject has actually been tested |
| 3. The room | guess how many of 100 students were left out of the test | the real exclusion rates, 1992 to 2022 |
| 5. Grades | drag where "proficient" should start | where the Governing Board put it, and what share of 4th graders clear it |

You can keep scrolling without answering. The answer then appears, and the epilogue notes that you didn't choose, or that you chose after seeing the answer. Answers are saved **only in your browser** (`localStorage`). Nothing is sent anywhere.

## Structure

```
index.html                 the skeleton: semantic markup and all the words
css/
  tokens.css               palette, type and spacing, with light and dark values
  base.css                 reset, typography, form controls, utilities
  story.css                page layout: hero, act titles, sticky figure + steps, gates, snapping
  components.css           pieces in story order: chooser, chips, file, versus table, methodology
js/
  main.js                  entry point: builds every act and starts the scroll engine
  state.js                 the reader: chosen face, chosen state, answers (saved locally)
  gates.js                 "choose before you see": hides an answer until you commit or scroll past
  scroll/
    steps.js               which text card is active, and tells its act
    motion.js              hero and act-title fades
  draw/
    faces.js               the hand-drawn kids (14 hair, 4 mouths, 4 extras)
    doodles.js             the scribbles on the opening screen
  acts/                    one module per act; each exports create…() → { section, onStep, redraw }
  data/
    naep.js                every NAEP figure the page uses, with its source
    student-file.js        the fields on a student's file and who writes each
    state-comparisons.js   2024 state means, standard errors and NAEP's 1,326 pairwise calls
  lib/                     small helpers: DOM, storage, seeded random, score distribution
```

**Dependencies (loaded at runtime, not bundled):**

- [D3 v7.8.5](https://d3js.org/) from cdnjs, used for scales, axes and data joins
- Google Fonts: Archivo, Source Serif 4, IBM Plex Mono

## Data

Every score, percentage and significance call on the page comes from a published NAEP source. None is synthetic or simulated. The kids are drawn, but the numbers they stand for are real.

- **NAEP Data Service**, retrieved October 22, 2026: which subjects and grades were assessed in which years (Act 1), and the reporting variables with their official labels (Act 4).
- **NAEP Data Service** (main NAEP, 2024 grade 4 mathematics, accommodations-permitted sample), retrieved October 24, 2026: national and state means, standard errors, percentiles and achievement-level percentages; results by economic status and race/ethnicity; NAEP's pairwise state significance calls; and "reporting standards not met" flags.
- **[2022 Mathematics Report Card technical appendix](https://www.nationsreportcard.gov/mathematics/supportive_files/2022_technical_appendix_math.pdf)** for the exclusion counts in Act 3, and [NCES inclusion history](https://nces.ed.gov/nationsreportcard/about/history_inclusion.aspx).
- **[NCES technical documentation](https://nces.ed.gov/nationsreportcard/tdw/analysis/summary_rules_minimum.aspx)** for the minimum reporting sample of 62 students and the sampling-area rule.
- **[USDA guidance on the Community Eligibility Provision](https://www.usda.gov/sites/default/files/guidance-documents/fns.sp35-2015-CEPRevisedTitleIGuidance.pdf)** for when school-lunch eligibility stopped tracking individual family income.
- **[NCES achievement level definitions](https://nces.ed.gov/nationsreportcard/about/achieve.aspx)**.

The **Methodology** section at the bottom of the page lists which NAEP variable each chart uses and explains how the Act 5 dots are placed between NAEP's eight published reference points.

## Accessibility

- Semantic landmarks (`header`, `main`, `section[aria-labelledby]`, `figure`/`figcaption`, `footer`), a skip link, and a single `h1` with an `h2` for each act.
- Every chart and crowd is an `svg role="img"` with an `aria-label`. Its `figcaption` is `aria-live`, so screen readers hear each change as you scroll.
- All choices are native inputs (checkboxes, radios, range, select) and work with the keyboard.
- Respects `prefers-reduced-motion` (no draw-in, no fades or drifting titles, no transitions) and `prefers-color-scheme` (charts redraw when the theme changes).

## Credits

Concept, direction and editorial decisions: **Angela Petrone.**  
Built with Claude (Anthropic) as a coding and research collaborator. See [`PROCESS.md`](PROCESS.md) for how this project was designed.
