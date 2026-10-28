# Process

How *Who writes the Nation's Report Card?* was designed and built: the principles behind it, the material it started from, the decisions that shaped it, the tech stack, and how the work moved.

---

## 1. Principles: data feminism

The piece follows the seven principles in *Data Feminism* by Catherine D'Ignazio and Lauren F. Klein (MIT Press, 2020). Each one became a concrete design move.

| Principle                            | What it asks                                      | How it shows up here                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------ | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Examine power**                    | Who makes the data, for whom, and who decides?    | The whole piece follows one question: *who writes the report card?* Act 4 tags every field on a student's file with its writer (**you**, **your school**, **the program**, or **left blank**).                                                                                                                                                                                                      |
| **Challenge power**                  | Make the decisions contestable, not just visible. | The reader is asked to make the same calls NAEP makes (which subjects count, where "proficient" starts) before seeing the official answer. The epilogue puts the reader's choice next to the real one. The aim is to show these were choices, not to prove the reader right.                                                                                                                        |
| **Elevate emotion and embodiment**   | Data comes from bodies; let the reader feel that. | The story is in the second person, present tense: *you are a nine-year-old*. A hundred hand-drawn kids stand in for the percentages, and the reader draws their own face, which stays visible (ringed in blue) in every chart.                                                                                                                                                                      |
| **Rethink binaries and hierarchies** | Question the categories themselves.               | Act 4 puts NAEP's race categories side by side across three eras and shows who chose the box in each era (you, then your school). It shows that "Sex," taken from school records, has only two values. Act 6 replaces the usual two-number gap with overlapping ranges: "a gap is a difference in the middle, not a wall between children." The drawn children faces are deliberately not gendered. |
| **Embrace pluralism**                | Many perspectives, not one view from nowhere.     | Several voices are kept apart: the reader's own answers, NAEP's published results, and the documentation's own wording (variable labels are quoted verbatim from NAEP's official documentation).                                                                                                                                                                                                    |
| **Consider context**                 | Numbers don't speak for themselves.               | Uncertainty is shown, not hidden: Act 7 draws state ranges and uses NAEP's own significance calls, so most "rankings" become ties. Act 8 shows groups that go unreported because of the 62-student minimum standard for reporting. The school-lunch measure is placed in its policy history (the Community Eligibility Provision, from 2014–15).                                                    |
| **Make labor visible**               | Show the work behind the data.                    | The file in Act 4 shows the people who fill in your file (your school, the program) instead of a clean dataset. The Methodology section names every variable and source, and this document records the authorship decisions.                                                                                                                                                                        |

Two further I established:

- **No synthetic scores, ever.** Every score, percentage and significance call is a published NAEP figure. Where the page needs something that NAEP doesn't publish (where each of 100 dots sits), it interpolates between NAEP's eight published reference points.
- **Scores only when they prove a point.** The piece is about how the report card is *made*, not about who scored what. Score charts appear in four acts (5–8), and each one serves an argument about a decision.

---

## 2. Raw source material

The piece started from two documents the author compiled on October 22, 2026, from live calls to the NAEP Data Service API.

### `NAEP_Data_Structure_Map.md`

A structural map of main NAEP (not Long-Term Trend), built by querying the API across every subject, grade and year from 1990 to 2026. These are the findings that became story beats:

- **26 assessment years, 1990–2024, and no subject covers them all.** Reading has the most (16 at grade 4); writing at grades 8 and 12 has one. → *Act 1: who decides which subjects count?*
- **116 geographies resolved:** the nation, states, regions and a set of large urban districts. → *Act 2: where you are decides which report you show up in.*
- **84 reporting subgroup variables in 11 groups.** These are school- and program-derived variables, not raw questionnaire items. → *Act 4: the student file.*
- **Race/ethnicity has three eras:** student-reported before 2002 (RACE/ETH), school-reported since (SDRACE), and the 2011 OMB categories (SRACE10). A student-reported version (DRACE10) is still collected and marked *"variable not used in NAEP reporting."* → *Act 4's race panel.*
- **"Gender" was relabeled "Sex"** ("Sex of student as taken from school records") with the same two values. 
- **School lunch eligibility exists in at least five versions** (SLUNCH, SLUNCH3/5/6, SLNCH05), with options like "School refused information." SLUNCH3 is empty in 2024 while ECONDIS ("economically disadvantaged, based on school records") continues. → *Acts 4 and 6: how your family's money gets measured without anyone asking you.*
- **Parental education comes from what the student says, and "Unknown" is a valid answer.** **Age for grade** is computed against a modal age (ex: 9 for grade 4). → *Act 4 fields.*
- **Disability and English-learner variables carry the caveat** *"results from this sample cannot be generalized to the total population of such students."* → *Act 3: who was left out of the test.*

### `NAEP_reporting_subgroups.xlsx`

One row per variable (code, NAEP's short and long label verbatim, values, years seen, subjects seen) plus a long-form values sheet, 271 other derived codes, and a coverage log of all 136 subject × grade × year variable lists. This is the source for the Methodology variable table and the student-file field labels.

### Data pulled while building (October 24, 2026)

From the NAEP Data Service, 2024 grade 4 mathematics, accommodations-permitted sample:

- the national mean (237.49, SE 0.283), the percentiles and the achievement-level cut points and percentages (Act 5)
- results by economic status and by race/ethnicity (Act 6)
- the means and standard errors of all 50 states and NAEP's pairwise significance calls (1,326 pairs) (Act 7)
- "reporting standards not met" flags by state and race group (Act 8)

### Facts verified against published documentation

- **Exclusion rates** (Act 3), from the 2022 Mathematics Report Card technical appendix: per 100 sampled 4th graders, 6 were excluded in 1992 and 2 in 2022, while the number identified as having a disability or learning English rose from 9 to 27.
- **The 62-student minimum** and the sampling-area rule for reporting a group (Act 8), from NCES technical documentation.
- **The Community Eligibility Provision**, nationwide from the 2014–15 school year (Acts 4 and 6), from USDA guidance.
- **Achievement level definitions** (Act 5), from NCES.

---

## 3. Decisions

These are the author's design decisions, roughly in the order they were made. Many came from reviewing a working build and reacting to it.

**Framing and audience**

- The audience is the **general public**. The piece is also a provocation for the staff of the National Assessment Governing Board, and it may become a portfolio piece. When the two pulled apart, readability for the public won: "this should not become too complex so that a general public member couldn't get it."
- It covers **the whole system**, not one finding, with a throughline running through it. The throughline is **second person**: "You are a 9 year old."
- The piece **does not use official NAEP or Nation's Report Card branding**. The opening scribbles are a child's generic doodles (a star, the letter A, the Americas, a sun, a watermelon, a lion, a tree).

**Data**

- **Never use synthetic data for scores.** Every figure is checked against a verifiable source.
- **Show scores only when necessary to support an argument.**
- The reader's answers are both **useful to the project and keep the reader engaged**: collection with deliberate friction.
- Variables are named in a **Methodology** section at the end, not in footnotes along the way.
- Use NAEP's own labels. ECONDIS was confirmed to be a real NAEP variable before it was used. 

**Interaction**

- **Choose before you see.** Each choice point hides its answer until the reader commits. Scrolling past reveals the answer anyway, and **you can always scroll back and choose**. The epilogue notes when you didn't choose or chose after seeing the answer.
- **Hand-drawn kids instead of dots**, in many varieties, with a **"choose your character"** step. 

**Visual and motion**

- **Section snapping** that follows the reader's scrolling. A scripted glide "feels mechanic," and that was rejected. The page snaps to each act's eyebrow so no space is left at the top.
- A "scroll to see more" cue and a first-scroll animation on the opening screen. 

---

## 4. Tech stack, and why

| Choice                                                                     | Why                                                                                                                                                 |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Plain HTML, CSS and JavaScript ES modules; no framework, no build step** | GitHub Pages serves it as-is. Anyone at NAGB or a reviewer can read the source without tooling, and it will still run in ten years.                 |
| **Semantic HTML holds all the words**                                      | The narrative can be read, translated or reviewed without running JavaScript. JS adds the charts and the interaction, not the content.              |
| **CSS in four layers** (tokens → base → story → components)                | Light and dark palettes live in one file. Layout and component styles are separate, so the scroll mechanics can change without touching the pieces. |
| **One module per act** (`create…() → { section, onStep, redraw }`)         | Each act can be edited or reordered on its own. `main.js` only wires them together.                                                                 |
| **D3 v7** (from cdnjs)                                                     | Scales, axes and data joins for the custom charts (the crowd, the dot plot, the range chart)                                                        |
| **Native CSS scroll-snap**, not a scrollytelling library                   | It follows the reader's own scroll momentum, so the page doesn't feel scripted. Step tracking is ~75 lines (`scroll/steps.js`).                     |
| **Native form controls** for every choice                                  | Keyboard and screen-reader support come free, and the controls are styled with CSS only.                                                            |
| `localStorage` **only**                                                    | Answers persist across visits without any server, account or tracking.                                                                              |
| **A seeded random number generator**                                       | The crowd order and the doodles look hand-made but are identical on every visit.                                                                    |
| **Type: Archivo, Source Serif 4, IBM Plex Mono**                           | The headline voice, the reading voice and the voice of the form, so the page reads like a document filled out about you.                            |

---

## 5. Development process

1. **Brainstorm (no building).** The project began as a conversation about how to turn the structure map into a data-feminist story: possible acts, simulations and ways to collect the reader's input. Angela set the constraints (no synthetic scores, a public audience, NAGB as the learning target) before any code was written.
2. **Verify, then write.** Every number was pulled live from the NAEP Data Service or checked against NCES and USDA documentation. Claims that couldn't be verified were cut.
3. **Build as a single-file prototype.** The first ~50 versions were one self-contained HTML page published as a private Claude artifact, so each round could be reviewed in a browser immediately.
4. **Review by looking.** Angela scrolled each build and responded with specific notes, often with screenshots (text lagging a step behind, a legend overlapping, an answer visible before the guess, a snap that felt mechanical). Each note became a change. Most of the decisions in §3 came from this loop.
5. **Split for the repository.** The final prototype was refactored into this structure: semantic HTML, layered CSS, and ES modules with documented data files. The page was then checked in a headless browser at desktop and phone widths for console errors, horizontal overflow and layout.

**Collaboration.** Angela set the direction and made the editorial calls listed above. Claude (Anthropic) did the research, data retrieval, and code.
