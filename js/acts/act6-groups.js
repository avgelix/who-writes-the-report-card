/* global d3 */
/**
 * Act 6 · Comparing groups · "What happens when your file is used?"
 *
 * One real comparison: 2024 grade 4 math by economic status as recorded by schools
 * (NAEP variable ECONDIS). First as two typical scores, then as overlapping ranges, so a gap
 * reads as a difference in the middle rather than a wall between children.
 *
 * Steps
 *   0  the typical (median) score of each group
 *   1  the middle half and the 10th to 90th percentile range, overlap highlighted
 *   2  the third group appears: "information not available"
 *   3  comparisons NAEP warns against (buttons)
 *   4  the setting around each student
 */
import { $, $$, setText, token } from "../lib/dom.js";
import { ECONOMIC_GROUPS, NATIONAL_GRADE4_MATH_2024 as NATIONAL } from "../data/naep.js";

/** Why NAEP warns against each comparison. Index matches the data-warning buttons in index.html. */
const WARNINGS = [
  "NAEP warns against this one. In 2005, schools reported “Asian/Pacific Islander” as one box. From 2011, Asian and Native Hawaiian/Pacific Islander are separate. The two numbers describe different groups of children.",
  "Possible, with a warning. The 1992 test left out students who needed accommodations; 2024 includes most of them. Any change mixes a change in who was tested with a change in what they knew.",
  "NAEP's own label says no. Title I changed between these years, and the variable's description states that comparing to earlier years is inappropriate.",
];

const PROFICIENT_CUT = NATIONAL.achievementLevels.find(level => level.name === "Proficient").cut;
const DISADVANTAGED = ECONOMIC_GROUPS[0];
const NOT_DISADVANTAGED = ECONOMIC_GROUPS[2];

export function createGroupsAct() {
  const section = $("#act-groups");
  const svg = d3.select("#chart-groups");
  const x = d3.scaleLinear().domain([170, 300]).range([40, 600]);
  let step = 1;

  svg.append("g").attr("class", "axis").attr("transform", "translate(0,340)")
    .call(d3.axisBottom(x).tickValues([180, 200, 220, 240, 260, 280, 300]).tickSize(4))
    .selectAll("text").attr("font-size", 11);

  // Where the middle halves overlap: from the 25th percentile of the higher group to the 75th of the lower.
  const overlapFrom = NOT_DISADVANTAGED.percentiles[1];
  const overlapTo = DISADVANTAGED.percentiles[3];
  const overlap = svg.append("rect").attr("x", x(overlapFrom)).attr("width", x(overlapTo) - x(overlapFrom))
    .attr("y", 40).attr("height", 280).attr("opacity", 0);

  const proficient = svg.append("g").attr("transform", `translate(${x(PROFICIENT_CUT)},0)`);
  proficient.append("line").attr("y1", 30).attr("y2", 330).attr("stroke-dasharray", "5 4");
  proficient.append("text").attr("y", 24).attr("text-anchor", "middle").attr("font-size", 11).text(`Proficient ${PROFICIENT_CUT}`);

  const rows = svg.selectAll("g.group").data(ECONOMIC_GROUPS).join("g").attr("class", "group")
    .attr("transform", (_, i) => `translate(0,${90 + i * 90})`);
  rows.append("text").attr("class", "group-name").attr("x", 40).attr("y", -26).attr("font-size", 12).text(d => d.name);
  rows.append("line").attr("class", "whisker").attr("stroke-width", 2);
  rows.append("rect").attr("class", "box").attr("y", -14).attr("height", 28);
  rows.append("line").attr("class", "median").attr("y1", -18).attr("y2", 18).attr("stroke-width", 3);
  rows.append("circle").attr("class", "point").attr("r", 9);
  rows.append("text").attr("class", "median-value").attr("y", -22).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", 600);

  function draw() {
    const ink = token("--ink");
    const showRanges = step >= 1;
    proficient.select("line").attr("stroke", ink);
    proficient.select("text").attr("fill", ink);
    overlap.attr("fill", token("--highlight")).transition().duration(500).attr("opacity", step === 1 || step === 2 ? 0.35 : 0);

    rows.each(function (group, i) {
      const row = d3.select(this);
      const color = token(group.cssColor);
      const [p10, p25, p50, p75, p90] = group.percentiles;
      const hidden = i === 1 && step < 2; // "information not available" arrives at step 2
      row.transition().duration(500).attr("opacity", hidden ? 0 : 1);
      row.select(".whisker").attr("stroke", color).attr("y1", 0).attr("y2", 0).attr("opacity", 0.6)
        .transition().duration(600).attr("x1", x(showRanges ? p10 : p50)).attr("x2", x(showRanges ? p90 : p50));
      row.select(".box").attr("fill", color).attr("fill-opacity", 0.28).attr("stroke", color)
        .transition().duration(600).attr("x", x(showRanges ? p25 : p50)).attr("width", showRanges ? x(p75) - x(p25) : 0);
      row.select(".median").attr("stroke", color).attr("x1", x(p50)).attr("x2", x(p50)).attr("opacity", showRanges ? 1 : 0);
      row.select(".point").attr("fill", color).attr("cx", x(p50)).attr("opacity", showRanges ? 0 : 1);
      row.select(".median-value").attr("fill", ink).attr("x", x(p50)).text(Math.round(p50));
      row.select(".group-name").attr("fill", ink);
    });

    setText("#caption-groups", step === 0
      ? "Typical (median) score for each group."
      : "Box: middle half of students. Line: 10th to 90th percentile. Highlight: where the boxes overlap.");
  }

  for (const button of $$("[data-warning]", section)) {
    button.addEventListener("click", () => {
      for (const other of $$("[data-warning]", section)) other.setAttribute("aria-pressed", String(other === button));
      setText("#warning-explanation", WARNINGS[Number(button.dataset.warning)]);
    });
  }

  function onStep(next) { step = next; draw(); }
  onStep(step);
  return { section, onStep, redraw: draw };
}
