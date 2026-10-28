/* global d3 */
/**
 * The scribbles on the opening screen: a star, a letter A, a sun, a square, a circle,
 * the Americas, a watermelon slice, a lion, a tree and a few stray marks, drawn in the same
 * hand as the faces.
 *
 * "Hand-drawn" here means: each shape is built from a few points, the edges are split into
 * short segments, every point is nudged a little, and a smooth curve is drawn through them.
 * The nudges come from a seeded random generator, so the drawing looks the same on every visit.
 *
 * On load the lines draw themselves in one after another (stroke-dashoffset), unless the
 * reader prefers reduced motion.
 */
import { seededRandom } from "../lib/random.js";
import { prefersReducedMotion } from "../lib/dom.js";

/** @param {SVGSVGElement} svgElement the <svg id="doodles"> in the hero */
export function drawDoodles(svgElement) {
  const svg = d3.select(svgElement);
  const random = seededRandom(11);
  const jitter = amount => (random() - 0.5) * 2 * amount;
  const smoothLine = d3.line().curve(d3.curveCatmullRom.alpha(0.5));
  const smoothLoop = d3.line().curve(d3.curveCatmullRomClosed.alpha(0.5));

  /** A shaky line through `points`: split each edge into `steps` pieces and nudge every point. */
  function shaky(points, closed, amount = 2.2, steps = 4) {
    const out = [];
    const edges = closed ? points.length : points.length - 1;
    for (let i = 0; i < edges; i++) {
      const [x0, y0] = points[i];
      const [x1, y1] = points[(i + 1) % points.length];
      for (let k = 0; k < steps; k++) {
        const t = k / steps;
        out.push([x0 + (x1 - x0) * t + jitter(amount), y0 + (y1 - y0) * t + jitter(amount)]);
      }
    }
    if (!closed) {
      const [x, y] = points[points.length - 1];
      out.push([x + jitter(amount), y + jitter(amount)]);
    }
    return closed ? smoothLoop(out) : smoothLine(out);
  }

  /** A circle drawn the way a child closes a loop: slightly more than one turn. */
  function loop(cx, cy, rx, ry, turns = 1.08, amount = 1.6) {
    const points = [];
    const perTurn = 34;
    for (let i = 0; i <= perTurn * turns; i++) {
      const a = (i / perTurn) * Math.PI * 2 - 1.2;
      points.push([cx + Math.cos(a) * (rx + jitter(amount)), cy + Math.sin(a) * (ry + jitter(amount))]);
    }
    return smoothLine(points);
  }

  /**
   * A placed drawing. `ink` picks a crayon: "" ink, "you" blue, "program" red, "school" green.
   * Each drawing gets its own pencil pressure (line width) via the --line-width property.
   */
  const place = (x, y, rotate, ink = "", scale = 1) =>
    svg.append("g")
      .attr("class", `doodle${ink ? ` ink-${ink}` : ""}`)
      .attr("transform", `translate(${x},${y}) rotate(${rotate}) scale(${scale})`)
      .style("--line-width", (1.7 + random() * 1.1).toFixed(2));
  const stroke = (group, d) => group.append("path").attr("d", d);
  const dot = (group, cx, cy, r) => group.append("circle").attr("class", "dot").attr("cx", cx).attr("cy", cy).attr("r", r);

  // Star
  {
    const g = place(298, 150, 19, "you", 1.25);
    const points = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 17 : 42;
      points.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    stroke(g, shaky(points, true, 1.6, 2));
  }
  // Letter A
  {
    const g = place(96, 62, -17, "", 0.72);
    stroke(g, shaky([[-30, 42], [0, -42], [30, 42]], false, 1.8, 3));
    stroke(g, shaky([[-17, 8], [18, 6]], false, 1.4, 2));
  }
  // Sun with a face
  {
    const g = place(522, 74, 9, "program", 0.78);
    stroke(g, loop(0, 0, 34, 34));
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + 0.2;
      stroke(g, shaky([[Math.cos(a) * 44, Math.sin(a) * 44], [Math.cos(a) * 64, Math.sin(a) * 64]], false, 1.2, 2));
    }
    dot(g, -11, -7, 2.6);
    dot(g, 11, -7, 2.6);
    stroke(g, "M-13,9 Q0,20 13,9");
  }
  // Square
  {
    const g = place(438, 300, 33, "", 0.58);
    stroke(g, shaky([[-34, -34], [34, -33], [35, 34], [-33, 35]], true, 1.8, 3));
  }
  // Circle
  {
    const g = place(566, 232, 0, "", 0.66);
    stroke(g, loop(0, 0, 38, 36, 1.12, 1.4));
  }
  // The Americas, roughly, as a child would trace them
  {
    const g = place(8, 128, -9, "", 0.92);
    const outline = [[0, 22], [18, 8], [44, 14], [66, 0], [92, 6], [112, 18], [104, 38], [92, 56], [84, 74], [92, 92],
      [80, 90], [70, 96], [60, 112], [64, 124], [78, 128], [96, 140], [112, 156], [110, 176], [98, 200], [86, 226],
      [76, 252], [68, 236], [64, 206], [60, 182], [52, 156], [48, 132], [38, 116], [26, 96], [16, 72], [8, 48]];
    stroke(g, shaky(outline, true, 1.4, 2));
  }
  // Watermelon slice
  {
    const g = place(448, 468, 23, "school", 0.82);
    const arc = r => Array.from({ length: 17 }, (_, i) => {
      const a = (Math.PI * i) / 16;
      return [Math.cos(a) * r, Math.sin(a) * r * 0.78];
    });
    stroke(g, shaky([[-62, 0], [62, 0]], false, 1.2, 4));
    stroke(g, smoothLine(arc(62).map(([x, y]) => [x + jitter(1.2), y + jitter(1.2)])));
    stroke(g, smoothLine(arc(50).map(([x, y]) => [x + jitter(1), y + jitter(1)])));
    for (const [x, y] of [[-22, 14], [0, 20], [22, 14], [-10, 30], [12, 30]]) stroke(g, `M${x},${y} q2,4 0,7`);
  }
  // Lion
  {
    const g = place(262, 432, -13, "program", 0.92);
    const mane = Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      const r = i % 2 ? 50 : 62;
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
    stroke(g, shaky(mane, true, 1.6, 2));
    stroke(g, loop(0, 0, 36, 34, 1.06, 1.2));
    stroke(g, loop(-24, -28, 8, 8, 1, 0.6));
    stroke(g, loop(24, -28, 8, 8, 1, 0.6));
    dot(g, -12, -8, 2.8);
    dot(g, 12, -8, 2.8);
    stroke(g, "M-6,4 L6,4 L0,11 Z");
    stroke(g, "M0,11 Q-6,20 -12,16 M0,11 Q6,20 12,16");
    stroke(g, "M-14,9 L-34,5 M-14,12 L-33,14 M14,9 L34,5 M14,12 L33,14");
  }
  // A little tree: ink trunk, green crown
  {
    const trunk = place(322, 318, -5, "", 0.85);
    stroke(trunk, shaky([[-7, 62], [-5, 10]], false, 1, 3));
    stroke(trunk, shaky([[7, 62], [5, 10]], false, 1, 3));
    stroke(trunk, shaky([[-1, 30], [-14, 18]], false, 0.8, 2));
    const crown = place(322, 318, -5, "school", 0.85);
    const outline = Array.from({ length: 14 }, (_, i) => {
      const a = (i * Math.PI * 2) / 14;
      const r = (i % 2 ? 30 : 40) + jitter(3);
      return [Math.cos(a) * r * 1.1, -14 + Math.sin(a) * r * 0.9];
    });
    stroke(crown, shaky(outline, true, 1.2, 2));
  }
  // Stray marks between drawings: a spiral, a zigzag, a wave, a few dots, a cross
  {
    const spiral = place(452, 170, -20, "", 0.9);
    stroke(spiral, smoothLine(Array.from({ length: 46 }, (_, i) => {
      const a = i * 0.42, r = 2 + i * 0.42;
      return [Math.cos(a) * r, Math.sin(a) * r];
    })));
    stroke(place(96, 478, -6, "you", 1), shaky([[0, 0], [14, -12], [28, 0], [42, -12], [56, 0], [70, -12]], false, 1, 2));
    stroke(place(372, 52, 12, "", 1), "M0,0 q8,-10 16,0 t16,0 t16,0");
    const dots = place(190, 190, 0, "", 1);
    for (const [x, y] of [[0, 0], [10, 6], [3, 14], [16, -4]]) dot(dots, x, y, 1.8);
    const cross = place(560, 392, -30, "program", 0.8);
    stroke(cross, shaky([[-14, 0], [14, 0]], false, 1, 2));
    stroke(cross, shaky([[0, -14], [0, 14]], false, 1, 2));
  }

  // Draw-in animation: each path's length is normalised to 1, then revealed in sequence.
  svg.selectAll("path").attr("pathLength", 1);
  if (prefersReducedMotion()) return;
  svg.selectAll("g.doodle").each(function (_, i) {
    d3.select(this).selectAll("path")
      .attr("stroke-dasharray", "1 1").attr("stroke-dashoffset", 1)
      .transition().delay(250 + i * 170).duration(900).ease(d3.easeCubicOut)
      .attr("stroke-dashoffset", 0)
      .on("end", function () { d3.select(this).attr("stroke-dasharray", null); });
  });
  svg.selectAll("circle.dot").attr("opacity", 0).transition().delay(1900).duration(300).attr("opacity", 1);
}
