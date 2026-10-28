/* global d3 */
/**
 * Act 1 · The subjects · "What did the nation decide to test?"
 *
 * The reader picks five subjects they think every 4th grader should be tested on, then sees
 * a year-by-subject grid of what NAEP actually assessed.
 *
 * Steps
 *   0  the grid, 4th grade
 *   1  reading and math highlighted
 *   2  writing highlighted
 *   3  the years after 2012 highlighted: only reading, math and science remain for 4th grade
 *   4  your picks marked in blue, with how often each was tested
 *   5  switch to 8th grade
 *
 * Gate: the grid stays hidden until the reader locks in five picks or scrolls past.
 */
import { $, $$, el, setText, token } from "../lib/dom.js";
import { ASSESSMENT_YEARS, SUBJECTS } from "../data/naep.js";
import { answers, updateAnswers } from "../state.js";
import { registerGate, refreshGates, wasScrolledPast } from "../gates.js";

const PICKS_NEEDED = 5;
const WIDTH = 640;
const LAYOUT = { left: 164, top: 26, rowHeight: 32, right: 44 };
LAYOUT.columnWidth = (WIDTH - LAYOUT.left - LAYOUT.right) / ASSESSMENT_YEARS.length;
const LABELLED_YEARS = [1990, 1996, 2002, 2009, 2015, 2024];

export function createSubjectsAct() {
  const section = $("#act-subjects");
  const scrolly = $("#subjects-scrolly");
  const svg = d3.select("#chart-subjects");
  const lockButton = $("#subjects-lock");
  let step = 0;
  let grade = 4;
  let draft = answers.subjects.slice();

  /* ---------- the five picks ---------- */

  const chips = $("#subject-chips");
  for (const subject of SUBJECTS) {
    const input = el("input", { type: "checkbox", value: subject.id, id: `pick-${subject.id}`, class: "visually-hidden" });
    input.checked = draft.includes(subject.id);
    chips.append(el("label", { class: "chip", for: input.id }, [input, el("span", { text: subject.name })]));
  }

  function syncPicks() {
    const inputs = $$("input", chips);
    const full = draft.length >= PICKS_NEEDED;
    for (const input of inputs) {
      input.checked = draft.includes(input.value);
      input.disabled = full && !input.checked; // at most five
    }
    lockButton.disabled = draft.length !== PICKS_NEEDED;
    const locked = answers.subjects.length === PICKS_NEEDED && draft.join() === answers.subjects.join();
    if (wasScrolledPast("subjects") && answers.subjects.length !== PICKS_NEEDED) {
      setText("#subjects-status", "You can still choose. You've already seen the answer.");
    } else {
      setText("#subjects-status", locked ? "Locked in." : draft.length < PICKS_NEEDED ? `Pick ${PICKS_NEEDED - draft.length} more.` : "Ready to lock in.");
    }
  }

  chips.addEventListener("change", event => {
    const { value, checked } = event.target;
    draft = checked ? [...draft, value] : draft.filter(id => id !== value);
    syncPicks();
  });

  lockButton.addEventListener("click", () => {
    updateAnswers({
      subjects: draft.slice(),
      afterReveal: { ...answers.afterReveal, subjects: wasScrolledPast("subjects") },
    });
    refreshGates();
    syncPicks();
    draw();
  });

  registerGate("subjects", {
    isAnswered: () => answers.subjects.length === PICKS_NEEDED,
    target: scrolly,
    className: "is-gated",
    boundary: () => scrolly,
    onScrolledPast: syncPicks,
  });
  syncPicks();

  /* ---------- grade toggle ---------- */

  for (const radio of $$('input[name="subjects-grade"]', section)) {
    radio.addEventListener("change", () => { grade = Number(radio.value); draw(); });
  }

  /* ---------- the grid ---------- */

  function draw() {
    svg.selectAll("*").remove();
    const ink = token("--ink");
    const you = token("--you");
    const rule = token("--rule");
    const { left, top, rowHeight, columnWidth } = LAYOUT;

    // Step 3 highlights the years after 2012.
    if (step === 3) {
      const first = ASSESSMENT_YEARS.indexOf(2013);
      svg.append("rect")
        .attr("x", left + first * columnWidth).attr("y", top - 6)
        .attr("width", (ASSESSMENT_YEARS.length - first) * columnWidth).attr("height", SUBJECTS.length * rowHeight + 8)
        .attr("fill", token("--highlight")).attr("opacity", 0.22);
    }

    ASSESSMENT_YEARS.forEach((year, i) => {
      if (!LABELLED_YEARS.includes(year)) return;
      svg.append("text").attr("class", "muted").attr("font-size", 10).attr("text-anchor", "middle")
        .attr("x", left + i * columnWidth + columnWidth / 2).attr("y", 14).text(year);
    });

    SUBJECTS.forEach((subject, row) => {
      const years = subject.yearsByGrade[grade] ?? [];
      const y = top + row * rowHeight;
      const emphasised =
        step === 1 ? ["reading", "math"].includes(subject.id) :
        step === 2 ? subject.id === "writing" :
        step === 3 ? ["reading", "math", "science"].includes(subject.id) : true;
      const picked = step === 4 && answers.subjects.includes(subject.id);
      const color = picked ? you : ink;

      svg.append("text")
        .attr("x", left - 10).attr("y", y + rowHeight / 2 + 4).attr("text-anchor", "end")
        .attr("font-size", 12).attr("font-weight", picked ? 600 : 400)
        .attr("fill", color).attr("opacity", emphasised ? 1 : 0.35).text(subject.name);

      ASSESSMENT_YEARS.forEach((year, i) => {
        const tested = years.includes(year);
        svg.append("rect")
          .attr("x", left + i * columnWidth + 2).attr("y", y + 4)
          .attr("width", columnWidth - 4).attr("height", rowHeight - 8)
          .attr("fill", tested ? ink : "none").attr("stroke", tested ? ink : rule)
          .attr("stroke-width", tested ? 1.5 : 1)
          .attr("opacity", tested ? (emphasised ? 1 : 0.2) : 0.5);
      });

      svg.append("text")
        .attr("x", WIDTH - 6).attr("y", y + rowHeight / 2 + 4).attr("text-anchor", "end")
        .attr("font-size", 12).attr("font-weight", 600)
        .attr("fill", color).attr("opacity", emphasised ? 1 : 0.35).text(years.length);

      if (picked) svg.append("rect").attr("x", 2).attr("y", y + 6).attr("width", 5).attr("height", rowHeight - 12).attr("fill", you);
    });

    svg.append("text").attr("class", "muted").attr("font-size", 10).attr("text-anchor", "end")
      .attr("x", WIDTH - 6).attr("y", top - 8).text("tests");
    setText("#caption-subjects", `Grade ${grade}.`);
    for (const radio of $$('input[name="subjects-grade"]', section)) radio.checked = Number(radio.value) === grade;
  }

  /** Step 4 text: your picks and how often each was tested in 4th grade. */
  function describePicks() {
    if (answers.subjects.length !== PICKS_NEEDED) {
      setText("#subjects-compare", "Lock in your picks above to see them here.");
      return;
    }
    const picked = answers.subjects.map(id => SUBJECTS.find(subject => subject.id === id));
    const neverTested = picked.filter(subject => subject.yearsByGrade[4].length === 0).length;
    setText("#subjects-compare",
      `Your picks, with 4th grade tests since 1990: ${picked.map(s => `${s.name} (${s.yearsByGrade[4].length})`).join(", ")}.` +
      (neverTested ? ` ${neverTested} of your picks ${neverTested > 1 ? "have" : "has"} never been tested in 4th grade.` : ""));
  }

  function onStep(next) {
    step = next;
    grade = step < 5 ? 4 : 8;
    draw();
    describePicks();
  }

  onStep(0);
  return { section, onStep, redraw: draw };
}
