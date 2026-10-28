/**
 * Epilogue · "Who wrote this?"
 *
 * Four panels compare what the reader chose along the way with the real numbers.
 * If the reader skipped a choice, the panel says so. If they chose after seeing the answer,
 * the panel notes that too. (This public version has no shared "other readers" totals;
 * every answer stays in the reader's browser.)
 */
import { $ } from "../lib/dom.js";
import { subjectName, EXCLUDED_1992, NATIONAL_GRADE4_MATH_2024 as NATIONAL } from "../data/naep.js";
import { countIndistinguishableStatePairs } from "../data/state-comparisons.js";
import { percentAtOrAbove } from "../lib/distribution.js";
import { answers, on } from "../state.js";

const NO_SELECTION = "You kept reading without making any selection.";
const AFTER_REVEAL = "You chose after seeing the answer.";
const REAL_PROFICIENT = NATIONAL.achievementLevels.find(level => level.name === "Proficient");

/** Write a main value and an optional smaller note into a <dd>. */
function fill(selector, main, note) {
  const cell = $(selector);
  cell.textContent = main;
  if (note) cell.append(Object.assign(document.createElement("small"), { textContent: note }));
}

export function createEpilogue() {
  const section = $("#epilogue");
  const { total, equal } = countIndistinguishableStatePairs();

  function render() {
    const after = key => (answers.afterReveal?.[key] ? AFTER_REVEAL : "");

    // Subjects
    if (answers.subjects.length === 5) fill("#yours-subjects", answers.subjects.map(subjectName).join(", "), after("subjects"));
    else fill("#yours-subjects", "No selection", NO_SELECTION);
    fill("#real-subjects", "Reading and math", "Tested 16 and 15 times in 4th grade. Science 3, the rest 0 to 4.");

    // Students left out in 1992
    if (answers.exclusionGuess != null) fill("#yours-exclusion", `${answers.exclusionGuess} of 100`, after("exclusion"));
    else fill("#yours-exclusion", "No guess", NO_SELECTION);
    fill("#real-exclusion", `${EXCLUDED_1992} of 100`, "Left out of the 1992 4th grade math test.");

    // Proficient line
    if (answers.proficientLine != null) {
      fill("#yours-proficient", `${answers.proficientLine} → ${Math.round(percentAtOrAbove(answers.proficientLine))}% proficient`, after("proficient"));
    } else {
      fill("#yours-proficient", "No line", NO_SELECTION);
    }
    fill("#real-proficient", `${REAL_PROFICIENT.cut} → ${Math.round(REAL_PROFICIENT.percentAtOrAbove)}% proficient`, "Set by the National Assessment Governing Board.");

    // Telling states apart
    const { tries, matched } = answers.stateCalls;
    if (tries) fill("#yours-states", `${matched} of ${tries} right`, "Calls that matched NAEP’s.");
    else fill("#yours-states", "No calls", NO_SELECTION);
    fill("#real-states", "About half can’t be told apart",
      `NAEP finds no measurable difference for ${equal.toLocaleString()} of ${total.toLocaleString()} pairs of states.`);
  }

  on("answers", render);
  render();
  return { section, onStep() {}, redraw: render };
}
