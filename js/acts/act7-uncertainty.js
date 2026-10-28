/* global d3 */
/**
 * Act 7 · How sure are we? · "Every number is a guess with a range"
 *
 * Every NAEP score is an estimate from a sample. The figure shows each state's 2024 grade 4
 * math average with its range (about a 95% range: average +/- 1.96 standard errors).
 * The reader picks two states and calls them "different" or "can't tell apart"; the answer is
 * NAEP's own significance call, not one computed here.
 *
 * Steps
 *   0  the nation's narrow range
 *   1  every state's range
 *   2  your turn: compare two states
 *   3  size isn't the whole story (NJ/NY vs. VT/WV)
 *   4  smaller groups, wider ranges (economic status, nationally)
 */
import { $, setText, token, fillSelect } from "../lib/dom.js";
import { STATES, ECONOMIC_GROUPS, stateName } from "../data/naep.js";
import { NATIONAL_MEAN, STATE_MEANS, comparePair, countIndistinguishableStatePairs } from "../data/state-comparisons.js";
import { answers, updateAnswers } from "../state.js";

const Z95 = 1.96;
const WIDTH = 640;
const ROW_HEIGHT = 11.2;
const TOP = 40;
const EXAMPLE_PAIRS = ["NJ", "NY", "VT", "WV"]; // step 3

export function createUncertaintyAct() {
  const section = $("#act-uncertainty");
  const svg = d3.select("#chart-uncertainty");
  const x = d3.scaleLinear().domain([218, 252]).range([70, 620]);
  const [selectA, selectB] = [$("#compare-state-a"), $("#compare-state-b")];
  const statesByAverage = STATES.map(([code]) => code).sort((a, b) => STATE_MEANS[b][0] - STATE_MEANS[a][0]);
  let step = 1;
  let pair = null;

  fillSelect(selectA, STATES);
  fillSelect(selectB, STATES);
  selectA.value = "NJ";
  selectB.value = "NY";

  const { total, equal } = countIndistinguishableStatePairs();
  setText("#indistinguishable-pairs", `${equal.toLocaleString()} of ${total.toLocaleString()}`);

  /* ---------- your call ---------- */

  function makeCall(callIsDifferent) {
    const a = selectA.value;
    const b = selectB.value;
    if (a === b) { setText("#compare-result", "Pick two different states."); return; }
    const call = comparePair(a, b);
    if (!call) { setText("#compare-result", "NAEP's comparison for this pair isn't in the data."); return; }

    pair = [a, b];
    const naepSaysDifferent = call !== "E";
    const matched = callIsDifferent === naepSaysDifferent;
    const calls = { tries: answers.stateCalls.tries + 1, matched: answers.stateCalls.matched + (matched ? 1 : 0) };
    updateAnswers({ stateCalls: calls });

    const [meanA] = STATE_MEANS[a];
    const [meanB] = STATE_MEANS[b];
    setText("#compare-result",
      `${matched ? "Right." : "Not quite."} ${stateName(a)} (${meanA.toFixed(1)}) and ${stateName(b)} (${meanB.toFixed(1)}) ` +
      `are ${Math.abs(meanA - meanB).toFixed(1)} points apart. ` +
      (naepSaysDifferent ? "NAEP says the difference is real." : "NAEP says it can't tell them apart.") +
      ` You've matched NAEP's call ${calls.matched} of ${calls.tries} times.`);
    draw();
  }

  $("#call-different").addEventListener("click", () => makeCall(true));
  $("#call-same").addEventListener("click", () => makeCall(false));
  for (const select of [selectA, selectB]) {
    select.addEventListener("change", () => {
      pair = [selectA.value, selectB.value];
      setText("#compare-result", "Make a call.");
      if (step === 2) draw();
    });
  }

  /* ---------- drawing ---------- */

  /** Step 4: three national groups by economic status. */
  function drawGroups() {
    const ink = token("--ink");
    svg.append("g").attr("class", "axis").attr("transform", "translate(0,560)")
      .call(d3.axisBottom(x).tickValues([220, 225, 230, 235, 240, 245, 250]).tickSize(5))
      .selectAll("text").attr("font-size", 15);
    // Top to bottom: highest average first.
    [...ECONOMIC_GROUPS].reverse().forEach((group, i) => {
      const y = 120 + i * 160;
      const color = token(group.cssColor);
      const low = group.mean - Z95 * group.standardError;
      const high = group.mean + Z95 * group.standardError;
      svg.append("text").attr("x", x(218)).attr("y", y - 40).attr("font-size", 18).attr("fill", ink).text(group.name);
      svg.append("rect").attr("x", x(low)).attr("y", y - 20).attr("width", Math.max(4, x(high) - x(low))).attr("height", 40)
        .attr("fill", color).attr("fill-opacity", 0.35).attr("stroke", color).attr("stroke-width", 1.5);
      svg.append("circle").attr("cx", x(group.mean)).attr("cy", y).attr("r", 8).attr("fill", color);
      const labelOnRight = x(high) + 14 < 500;
      svg.append("text")
        .attr("x", labelOnRight ? x(high) + 14 : x(low) - 14).attr("y", y + 6)
        .attr("text-anchor", labelOnRight ? "start" : "end")
        .attr("font-size", 17).attr("font-weight", 600).attr("fill", ink)
        .text(`${group.mean.toFixed(1)} ± ${(Z95 * group.standardError).toFixed(1)}`);
    });
    setText("#caption-uncertainty", "2024 · 4th grade math · national, by economic status. Bars: about a 95% range.");
  }

  /** Steps 0 to 3: every state's range, sorted by average, with the nation as a band. */
  function drawStates() {
    const ink = token("--ink");
    const you = token("--you");
    const program = token("--program");
    const bottom = TOP + statesByAverage.length * ROW_HEIGHT;
    const nationLow = NATIONAL_MEAN.mean - Z95 * NATIONAL_MEAN.standardError;
    const nationHigh = NATIONAL_MEAN.mean + Z95 * NATIONAL_MEAN.standardError;

    svg.append("g").attr("class", "axis").attr("transform", `translate(0,${bottom + 8})`)
      .call(d3.axisBottom(x).tickValues([220, 225, 230, 235, 240, 245, 250]).tickSize(4))
      .selectAll("text").attr("font-size", 13);
    svg.append("rect").attr("x", x(nationLow)).attr("width", x(nationHigh) - x(nationLow))
      .attr("y", TOP - 8).attr("height", bottom - TOP + 12).attr("fill", program).attr("opacity", step === 0 ? 0.35 : 0.15);
    svg.append("line").attr("x1", x(NATIONAL_MEAN.mean)).attr("x2", x(NATIONAL_MEAN.mean))
      .attr("y1", TOP - 14).attr("y2", bottom + 4).attr("stroke", program).attr("stroke-width", 1.5);
    svg.append("text").attr("x", x(NATIONAL_MEAN.mean)).attr("y", TOP - 20).attr("text-anchor", "middle")
      .attr("font-size", 14).attr("font-weight", 600).attr("fill", program).text(`nation ${NATIONAL_MEAN.mean.toFixed(1)}`);

    const focus = step === 2 && pair ? pair : step === 3 ? EXAMPLE_PAIRS : null;
    statesByAverage.forEach((code, i) => {
      const y = TOP + i * ROW_HEIGHT + ROW_HEIGHT / 2;
      const [mean, standardError] = STATE_MEANS[code];
      const focused = Boolean(focus?.includes(code));
      const dimmed = focus && !focused;
      const color = focused ? you : ink;
      const opacity = step === 0 ? 0.15 : dimmed ? 0.3 : 1;
      if (focused) {
        svg.append("rect").attr("x", 0).attr("y", y - ROW_HEIGHT / 2).attr("width", WIDTH).attr("height", ROW_HEIGHT)
          .attr("fill", token("--highlight")).attr("opacity", 0.35);
      }
      svg.append("text").attr("x", 58).attr("y", y + 4).attr("text-anchor", "end").attr("font-size", 10.5)
        .attr("fill", color).attr("opacity", step === 0 ? 0.25 : dimmed ? 0.35 : 1).text(code);
      svg.append("line").attr("x1", x(mean - Z95 * standardError)).attr("x2", x(mean + Z95 * standardError))
        .attr("y1", y).attr("y2", y).attr("stroke", color).attr("stroke-width", 3).attr("opacity", opacity);
      svg.append("circle").attr("cx", x(mean)).attr("cy", y).attr("r", 3.4).attr("fill", color).attr("opacity", opacity);
    });
    setText("#caption-uncertainty", "2024 · 4th grade math · state averages, sorted. Lines: about a 95% range. Band: the nation.");
  }

  function draw() {
    svg.selectAll("*").remove();
    if (step === 4) drawGroups();
    else drawStates();
  }

  function onStep(next) {
    step = next;
    if (step === 2 && !pair) pair = [selectA.value, selectB.value];
    draw();
  }

  onStep(step);
  return { section, onStep, redraw: draw };
}
