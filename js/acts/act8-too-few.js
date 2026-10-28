/* global d3 */
/**
 * Act 8 · Too few to count · "Some children take the test and don't show up"
 *
 * A grid of states by race group (2024 grade 4 math). A filled square means NAEP published a
 * result for that group in that state; a dashed open square means "reporting standards not met".
 * No scores are shown on purpose: this chart is only about who appears.
 *
 * Steps
 *   0  the whole grid
 *   1  Native Hawaiian / Pacific Islander column highlighted
 *   2  American Indian / Alaska Native column highlighted
 *   3  your state highlighted, with the groups missing from it
 */
import { $, setText, token, fillSelect } from "../lib/dom.js";
import { STATES, RACE_GROUPS, RACE_REPORTED, stateName } from "../data/naep.js";
import { getSelectedState, setSelectedState, on } from "../state.js";

const LAYOUT = { left: 62, top: 64, columnWidth: 80, rowHeight: 14, width: 640 };
const HIGHLIGHT_AT_STEP = { 1: 5, 2: 4 }; // step -> column index

export function createTooFewAct() {
  const section = $("#act-too-few");
  const svg = d3.select("#chart-too-few");
  const select = $("#too-few-state");
  let step = 0;

  fillSelect(select, STATES);
  select.value = getSelectedState();
  select.addEventListener("change", () => setSelectedState(select.value));
  on("state", code => { select.value = code; draw(); });

  const publishedCount = column => STATES.filter(([code]) => RACE_REPORTED[code][column] === "1").length;

  function draw() {
    svg.selectAll("*").remove();
    const ink = token("--ink");
    const blank = token("--blank");
    const you = token("--you");
    const { left, top, columnWidth, rowHeight, width } = LAYOUT;
    const highlighted = HIGHLIGHT_AT_STEP[step];
    const isEmphasised = column => highlighted == null || column === highlighted;
    const selected = getSelectedState();

    RACE_GROUPS.forEach((group, column) => {
      const cx = left + column * columnWidth + columnWidth / 2;
      svg.append("text").attr("x", cx).attr("y", top - 32).attr("text-anchor", "middle").attr("font-size", 14)
        .attr("font-weight", highlighted === column ? 700 : 400).attr("opacity", isEmphasised(column) ? 1 : 0.35)
        .text(group.short).append("title").text(group.name);
      svg.append("text").attr("class", "muted").attr("x", cx).attr("y", top - 14).attr("text-anchor", "middle")
        .attr("font-size", 12).attr("opacity", isEmphasised(column) ? 1 : 0.35).text(`${publishedCount(column)}/51`);
    });

    STATES.forEach(([code], row) => {
      const y = top + row * rowHeight;
      const isYours = code === selected;
      if (isYours && step === 3) {
        svg.append("rect").attr("x", 0).attr("y", y - 1).attr("width", width).attr("height", rowHeight)
          .attr("fill", token("--highlight")).attr("opacity", 0.45);
      }
      svg.append("text").attr("x", left - 8).attr("y", y + rowHeight - 2).attr("text-anchor", "end").attr("font-size", 10.5)
        .attr("font-weight", isYours ? 700 : 400).attr("fill", isYours ? you : ink).text(code);
      [...RACE_REPORTED[code]].forEach((flag, column) => {
        const published = flag === "1";
        svg.append("rect")
          .attr("x", left + column * columnWidth + 10).attr("y", y + 1)
          .attr("width", columnWidth - 20).attr("height", rowHeight - 2.5)
          .attr("fill", published ? ink : "none").attr("stroke", published ? ink : blank)
          .attr("stroke-dasharray", published ? null : "2 2").attr("opacity", isEmphasised(column) ? 1 : 0.2);
      });
    });

    const legend = svg.append("g").attr("transform", `translate(${left},${top + STATES.length * rowHeight + 18})`);
    legend.append("rect").attr("width", 16).attr("height", 9).attr("fill", ink);
    legend.append("text").attr("x", 24).attr("y", 10).attr("font-size", 13).text("result published");
    legend.append("rect").attr("x", 200).attr("width", 16).attr("height", 9).attr("fill", "none")
      .attr("stroke", blank).attr("stroke-dasharray", "2 2");
    legend.append("text").attr("x", 224).attr("y", 10).attr("font-size", 13).text("too few to report");

    const missing = [...RACE_REPORTED[selected]].map((flag, column) => (flag === "0" ? RACE_GROUPS[column].name : null)).filter(Boolean);
    setText("#too-few-yours", missing.length
      ? `${stateName(selected)}: no published result for ${missing.join(", ")} students in 2024 4th grade math.`
      : `${stateName(selected)}: every group has a published result.`);
    setText("#caption-too-few", "2024 · 4th grade math · school-reported race, 2011 categories");
  }

  function onStep(next) { step = next; draw(); }
  onStep(step);
  return { section, onStep, redraw: draw };
}
