/* global d3 */
/**
 * Act 5 · The grades · "What does a score actually say?"
 *
 * Real 2024 grade 4 math results. One average, then the spread as 100 dots (each 1% of
 * students), then the reader drags their own "proficient" line before seeing the real one.
 * Dots are placed with lib/distribution.js; see that file for what is exact and what is not.
 *
 * Steps
 *   0  the average only
 *   1  the spread
 *   2  your turn: drag the line
 *   3  the Governing Board's real lines (Basic, Proficient, Advanced)
 *   4  "Proficient" is not "grade level"
 *
 * Gate: steps 3 and 4 stay hidden until the reader locks in a line or scrolls past.
 */
import { $, setText, token } from "../lib/dom.js";
import { NATIONAL_GRADE4_MATH_2024 as NATIONAL } from "../data/naep.js";
import { scoreAtPercent, percentAtOrAbove, KNOWN_RANGE } from "../lib/distribution.js";
import { YOU, CROWD_SIZE, answers, updateAnswers } from "../state.js";
import { registerGate, refreshGates, isOpen, wasScrolledPast } from "../gates.js";

const BASELINE = 330;
const DOT_RADIUS = 6.2;
const STACK_GAP = 13;
const BIN_WIDTH = 4; // scores per column of dots
const REAL_PROFICIENT = NATIONAL.achievementLevels.find(level => level.name === "Proficient");

export function createGradesAct() {
  const section = $("#act-grades");
  const steps = $("#grades-steps");
  const slider = $("#proficient-line");
  const svg = d3.select("#chart-grades");
  const x = d3.scaleLinear().domain([170, 300]).range([40, 600]);
  let step = 1;

  /* ---------- the 100 dots ---------- */

  // Each dot is one percentile (0.5%, 1.5%, ... 99.5%). Dots inside the known range sit at their
  // interpolated score; the lowest and highest dots go into labelled piles at either end.
  const dots = d3.range(CROWD_SIZE).map(i => {
    const percent = i + 0.5;
    if (percent < KNOWN_RANGE.lowestPercent) return { i, zone: "low" };
    if (percent > KNOWN_RANGE.highestPercent) return { i, zone: "high" };
    return { i, zone: "known", score: scoreAtPercent(percent) };
  });
  {
    const columns = {};
    let low = 0, high = 0;
    for (const dot of dots) {
      if (dot.zone === "known") {
        const column = Math.floor(dot.score / BIN_WIDTH);
        columns[column] = columns[column] ?? 0;
        dot.x = x(column * BIN_WIDTH + BIN_WIDTH / 2);
        dot.stack = columns[column]++;
      } else if (dot.zone === "low") {
        dot.x = x(176) + (low % 2) * 14; dot.stack = Math.floor(low / 2); low++;
      } else {
        dot.x = x(290) + (high % 2) * 14; dot.stack = Math.floor(high / 2); high++;
      }
    }
  }

  svg.append("g").attr("class", "axis").attr("transform", `translate(0,${BASELINE + 14})`)
    .call(d3.axisBottom(x).tickValues([180, 200, 220, 240, 260, 280, 300]).tickSize(4))
    .selectAll("text").attr("font-size", 11);
  const pileLabels = svg.append("g");
  pileLabels.append("text").attr("class", "muted").attr("x", x(176) + 7).attr("y", BASELINE + 52)
    .attr("text-anchor", "middle").attr("font-size", 10).text(`lowest 10%: under ${Math.round(KNOWN_RANGE.lowestScore)}`);
  pileLabels.append("text").attr("class", "muted").attr("x", x(290) + 7).attr("y", BASELINE + 52)
    .attr("text-anchor", "middle").attr("font-size", 10).text(`top 9%: ${KNOWN_RANGE.highestScore}+`);

  const dotMarks = svg.append("g").selectAll("circle").data(dots).join("circle")
    .attr("r", DOT_RADIUS).attr("cx", x(NATIONAL.mean)).attr("cy", BASELINE);

  const averageMark = svg.append("g");
  averageMark.append("line").attr("y1", 40).attr("y2", BASELINE + 10).attr("stroke-width", 2);
  averageMark.append("text").attr("y", 32).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", 600)
    .text(`average ${Math.round(NATIONAL.mean)}`);

  const yourLine = svg.append("g").attr("opacity", 0);
  yourLine.append("line").attr("y1", 60).attr("y2", BASELINE + 10).attr("stroke-width", 3);
  yourLine.append("text").attr("y", 52).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", 600);

  const realLines = svg.append("g").attr("opacity", 0);
  for (const level of NATIONAL.achievementLevels) {
    const isProficient = level === REAL_PROFICIENT;
    const g = realLines.append("g").attr("transform", `translate(${x(level.cut)},0)`);
    g.append("line").attr("y1", 80).attr("y2", BASELINE + 10)
      .attr("stroke-width", isProficient ? 3 : 1.5).attr("stroke-dasharray", isProficient ? null : "5 4");
    g.append("text").attr("y", 72).attr("text-anchor", "middle").attr("font-size", 11)
      .attr("font-weight", isProficient ? 700 : 400).text(`${level.name} ${level.cut}`);
  }

  /* ---------- your line ---------- */

  slider.min = Math.ceil(KNOWN_RANGE.lowestScore);
  slider.max = KNOWN_RANGE.highestScore;
  if (answers.proficientLine != null) slider.value = answers.proficientLine;

  function describeSlider() {
    setText("#proficient-headline", `${Math.round(percentAtOrAbove(Number(slider.value)))}% of America's 4th graders are "proficient"`);
    if (step === 2) draw();
  }
  slider.addEventListener("input", describeSlider);

  $("#proficient-lock").addEventListener("click", () => {
    updateAnswers({
      proficientLine: Number(slider.value),
      afterReveal: { ...answers.afterReveal, proficient: wasScrolledPast("proficient") },
    });
    setText("#proficient-status", `Locked in at ${answers.proficientLine}.`);
    describeComparison();
    refreshGates();
  });
  if (answers.proficientLine != null) setText("#proficient-status", `Locked in at ${answers.proficientLine}.`);

  /** Step 3 text: your line against the real one. */
  function describeComparison() {
    const line = answers.proficientLine;
    if (line == null) {
      setText("#proficient-compare", "Lock in your own line in the step above to compare.");
      return;
    }
    const yours = Math.round(percentAtOrAbove(line));
    const real = Math.round(REAL_PROFICIENT.percentAtOrAbove);
    setText("#proficient-compare",
      `Your line at ${line} would have made ${yours}% of 4th graders proficient, ` +
      `${Math.abs(yours - real)} points ${yours > real ? "more" : "fewer"} than the real line. ` +
      "Same students, same answers, different headline.");
  }

  registerGate("proficient", {
    isAnswered: () => answers.proficientLine != null,
    target: steps,
    className: "is-gated",
    boundary: () => $('[data-step="3"] .card', steps),
    onScrolledPast() {
      setText("#proficient-status", "You can still draw your line. You've already seen the real one.");
      draw();
    },
  });

  /* ---------- drawing ---------- */

  function draw() {
    const ink = token("--ink");
    const you = token("--you");
    const program = token("--program");
    const spread = step >= 1;
    const revealed = step >= 3 && isOpen("proficient");
    const drawnLine = step === 2 ? Number(slider.value) : step >= 3 ? answers.proficientLine : null;
    const colorLine = step === 2 ? drawnLine : revealed ? REAL_PROFICIENT.cut : null;

    averageMark.attr("transform", `translate(${x(NATIONAL.mean)},0)`).attr("opacity", step === 0 ? 1 : 0.35);
    averageMark.select("line").attr("stroke", ink);
    averageMark.select("text").attr("fill", ink);

    dotMarks
      .attr("fill", dot => {
        const above = colorLine != null && (dot.zone === "high" || (dot.zone === "known" && dot.score >= colorLine));
        return above ? token("--school") : token("--ink-faint");
      })
      .attr("stroke", dot => (dot.i === YOU ? you : "none")).attr("stroke-width", 3)
      .attr("opacity", spread ? 1 : 0.25)
      .transition().duration(spread ? 900 : 500)
      .attr("cx", dot => (spread ? dot.x : x(NATIONAL.mean) + ((dot.i % 10) - 5) * 1.2))
      .attr("cy", dot => (spread ? BASELINE - dot.stack * STACK_GAP : BASELINE - Math.floor(dot.i / 10) * 1.5));
    pileLabels.attr("opacity", spread ? 1 : 0);

    yourLine.attr("opacity", drawnLine != null ? 1 : 0).attr("transform", `translate(${x(drawnLine ?? NATIONAL.mean)},0)`);
    yourLine.select("line").attr("stroke", you);
    yourLine.select("text").attr("fill", you).text(drawnLine != null ? `your line ${drawnLine}` : "");

    realLines.attr("opacity", revealed ? 1 : 0);
    realLines.selectAll("line").attr("stroke", program);
    realLines.selectAll("text").attr("fill", program);

    setText("#caption-grades",
      step === 0 ? "One number." :
      step === 1 ? "100 dots, each standing for 1% of 4th graders. Blue ring: you." :
      step === 2 ? "Green dots are at or above your line." :
      revealed ? "Green dots are at or above Proficient." : "");
  }

  function onStep(next) {
    step = next;
    draw();
    describeComparison();
  }

  describeSlider();
  onStep(step);
  return { section, onStep, redraw: draw };
}
