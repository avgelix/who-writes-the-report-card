/* global d3 */
/**
 * Act 3 · Who was in the room · "Who was left out of the test?"
 *
 * The reader guesses how many of every 100 sampled 4th graders were left out of the 1992 math
 * test. Then the crowd shows, year by year, who was identified as having a disability or
 * learning English, who of them was tested, and who was left out. The same faces are left
 * out each time (see RANK in state.js), so the reader can follow their own face.
 *
 * Steps
 *   0  1992        1  1996        2  2003        3  2022
 *   4  Detroit 2022: the crowd becomes 100 students with a disability
 *
 * Gate: the crowd stays hidden until the reader locks in a guess or scrolls past.
 */
import { $, setText, token } from "../lib/dom.js";
import { EXCLUSION_STEPS, EXCLUDED_1992 } from "../data/naep.js";
import { YOU, RANK, CROWD_SIZE, answers, updateAnswers, on } from "../state.js";
import { registerGate, refreshGates, wasScrolledPast } from "../gates.js";
import { createFaces, paintFaces, applyFaceStyle, gridPosition } from "../draw/faces.js";

export function createRoomAct() {
  const section = $("#act-room");
  const scrolly = $("#room-scrolly");
  const slider = $("#exclusion-guess");
  const output = $("#exclusion-guess-value");
  const svg = d3.select("#crowd-room");
  const crowd = createFaces(svg.append("g"), d3.range(CROWD_SIZE))
    .attr("transform", seat => `translate(${gridPosition(seat, 10, 48, 20, 20)})`);
  const legend = svg.append("g").attr("transform", "translate(20,520)");
  let step = 0;

  /* ---------- the guess ---------- */

  if (answers.exclusionGuess != null) slider.value = answers.exclusionGuess;
  output.value = slider.value;
  slider.addEventListener("input", () => { output.value = slider.value; });

  $("#exclusion-lock").addEventListener("click", () => {
    updateAnswers({
      exclusionGuess: Number(slider.value),
      afterReveal: { ...answers.afterReveal, exclusion: wasScrolledPast("exclusion") },
    });
    setText("#exclusion-status", `Locked in: ${answers.exclusionGuess}.`);
    describeGuess();
    refreshGates();
  });
  if (answers.exclusionGuess != null) setText("#exclusion-status", `Locked in: ${answers.exclusionGuess}.`);

  /** Step 0 text: your guess against the real number. */
  function describeGuess() {
    const guess = answers.exclusionGuess;
    if (guess == null) {
      setText("#exclusion-compare", wasScrolledPast("exclusion")
        ? `You haven't guessed yet. The answer was ${EXCLUDED_1992}.`
        : "Lock in a guess above to compare.");
      return;
    }
    const verdict =
      guess === EXCLUDED_1992 ? " Exactly right." :
      guess < EXCLUDED_1992 ? " More were left out than you thought." :
      " Fewer than you thought, but six children per hundred is still a full row of a classroom.";
    setText("#exclusion-compare", `You guessed ${guess}. The answer was ${EXCLUDED_1992}.${verdict}`);
  }

  registerGate("exclusion", {
    isAnswered: () => answers.exclusionGuess != null,
    target: scrolly,
    className: "is-gated",
    boundary: () => scrolly,
    onScrolledPast() {
      setText("#exclusion-status", "You can still guess. You've already seen the answer.");
      describeGuess();
    },
  });
  describeGuess();

  /* ---------- the crowd ---------- */

  /** The three ways a face can look in this act. */
  function looks() {
    return {
      leftOut: { color: token("--blank"), dashed: "3 3", opacity: 0.75 },
      tested: { color: token("--school"), fill: token("--school"), fillOpacity: 0.22, lineWidth: 2 },
      notIdentified: { color: token("--ink-faint"), opacity: 0.7 },
    };
  }

  function drawLegend(items) {
    legend.selectAll("*").remove();
    let x = 0;
    for (const [label, look] of items) {
      const item = legend.append("g").attr("transform", `translate(${x},0)`);
      const face = createFaces(item.append("g").attr("transform", "translate(9,9)"), [0], { simple: true });
      paintFaces(face, () => ({ size: 8, lineWidth: 1.6, ...look }));
      const text = item.append("text").attr("x", 24).attr("y", 13).attr("font-size", 13).text(label);
      let width = 0;
      try { width = text.node().getComputedTextLength(); } catch { /* not rendered yet */ }
      x += 24 + (width || label.length * 8) + 28; // each item starts after the previous label
    }
  }

  function onStep(next) {
    step = next;
    const data = EXCLUSION_STEPS[step];
    const style = looks();
    paintFaces(crowd, seat => {
      const place = RANK[seat];
      const look = place < data.excluded ? style.leftOut : place < data.identified ? style.tested : style.notIdentified;
      return { size: 13.5, lineWidth: 1.7, isYou: seat === YOU, ...look };
    });
    drawLegend(data.detroit
      ? [["Included", style.tested], ["Not included", style.leftOut]]
      : [["Not identified", style.notIdentified], ["Identified, tested", style.tested], ["Left out", style.leftOut]]);
    const youLeftOut = RANK[YOU] < data.excluded;
    setText("#caption-room", `${data.caption} · Your face (blue ring) was ${youLeftOut ? "left out" : "tested"}.`);
  }

  on("character", () => { applyFaceStyle(crowd); onStep(step); });
  onStep(step);
  return { section, onStep, redraw: () => onStep(step) };
}
