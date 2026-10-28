/* global d3 */
/**
 * Hand-drawn children's faces.
 *
 * Every face is drawn in a 2-unit box (head radius 1) and scaled into place, so the same
 * drawing works at 8px in a legend and 120px in the character preview. Lines keep a fixed
 * on-screen width at any scale (vector-effect: non-scaling-stroke).
 *
 * A face is a head, two eyes and a mouth, plus optional hair and an extra (glasses,
 * freckles, a bandage). Faces in the crowd get a varied style from their seat number;
 * your own face uses the character you chose in the prologue.
 *
 * Hairstyles are deliberately not gendered: Act 4 is about schools filling in a student's
 * sex for them, so the drawings avoid doing the same.
 */
import { token } from "../lib/dom.js";
import { YOU, getCharacter } from "../state.js";

/* ---------------- parts ---------------- */

/** Short strokes radiating from the top of the head, generated rather than hand-written. */
const TUFTS = (() => {
  let path = "";
  for (let degrees = -155; degrees <= -25; degrees += 26) {
    const a = (degrees * Math.PI) / 180;
    path += `M${(Math.cos(a) * 1.02).toFixed(2)},${(Math.sin(a) * 1.02).toFixed(2)} ` +
            `L${(Math.cos(a) * 1.34).toFixed(2)},${(Math.sin(a) * 1.34).toFixed(2)} `;
  }
  return path;
})();

/** Hairstyles. `dash` draws the stroke dotted (a buzz cut). */
export const HAIR = [
  { name: "Spiky", path: "M-0.8,-0.6 L-0.62,-1.22 L-0.38,-0.9 L-0.12,-1.34 L0.12,-0.94 L0.38,-1.3 L0.6,-0.88 L0.82,-1.16 L0.86,-0.52" },
  { name: "Tufts", path: TUFTS },
  { name: "Curly", path: "M-0.94,-0.34 c-0.28,-0.22 0,-0.62 0.26,-0.44 c-0.06,-0.36 0.36,-0.5 0.46,-0.22 c0.08,-0.34 0.5,-0.34 0.46,-0.02 c0.24,-0.24 0.56,0.02 0.38,0.28 c0.22,0.02 0.24,0.3 0.08,0.4" },
  { name: "Bangs", path: "M-0.99,-0.1 C-0.9,-1.25 0.9,-1.25 0.99,-0.1 M-0.78,-0.62 Q-0.2,-0.32 0.22,-0.96 Q0.5,-0.55 0.86,-0.52" },
  { name: "Flick", path: "M0.05,-1 C0.1,-1.48 0.58,-1.52 0.78,-1.3 M0.05,-1 C-0.06,-1.38 -0.42,-1.42 -0.52,-1.2" },
  { name: "None", path: "" },
  { name: "Cowlick", path: "M0,-1 C-0.06,-1.38 0.32,-1.48 0.38,-1.2" },
  { name: "Swoop", path: "M-0.96,-0.28 C-0.82,-1.22 0.32,-1.32 0.96,-0.5 C0.5,-0.82 -0.3,-0.88 -0.96,-0.28" },
  { name: "Puff", path: "M-1.02,-0.2 C-1.45,-0.6 -1.0,-1.35 -0.45,-1.22 C-0.25,-1.6 0.35,-1.6 0.5,-1.22 C1.05,-1.35 1.45,-0.6 1.02,-0.2" },
  { name: "Buzz", path: "M-0.86,-0.52 A1.06,1.06 0 0 1 0.86,-0.52", dash: "1 3" },
  { name: "Ridge", path: "M-0.22,-0.98 L-0.13,-1.4 L0,-1.02 L0.13,-1.42 L0.22,-0.98" },
  { name: "Long", path: "M-0.95,-0.3 C-0.9,-1.25 0.9,-1.25 0.95,-0.3 L1.06,0.75 M-0.95,-0.3 L-1.06,0.75" },
  { name: "Wavy", path: "M-0.92,-0.48 q0.16,-0.4 0.31,-0.12 q0.16,-0.44 0.31,-0.14 q0.16,-0.44 0.31,-0.12 q0.16,-0.44 0.31,-0.12 q0.18,-0.38 0.32,-0.02" },
  { name: "Beanie", path: "M-0.98,-0.32 C-0.98,-1.3 0.98,-1.3 0.98,-0.32 Z M-1.08,-0.32 L1.08,-0.32 M-0.13,-1.12 a0.13,0.13 0 1,0 0.26,0 a0.13,0.13 0 1,0 -0.26,0" },
];

export const MOUTHS = [
  { name: "Smile", path: "M-0.42,0.22 Q0,0.62 0.42,0.22" },
  { name: "Grin", path: "M-0.42,0.18 Q0,0.72 0.42,0.18 Z" },
  { name: "Small", path: "M-0.22,0.3 Q0,0.46 0.22,0.3" },
  { name: "Oh", path: "M-0.1,0.34 a0.1,0.12 0 1,0 0.2,0 a0.1,0.12 0 1,0 -0.2,0" },
];

export const EXTRAS = [{ name: "Nothing" }, { name: "Glasses" }, { name: "Freckles" }, { name: "Bandage" }];

/* ---------------- who looks like what ---------------- */

/**
 * The style of the face in a given seat. Crowd faces get a varied but stable look from
 * their seat number; your seat uses your chosen character when you have one.
 * @param {number} seat 0 to 99
 * @returns {{hair: number, mouth: number, extra: number}}
 */
export function styleForSeat(seat) {
  if (seat === YOU && getCharacter()) return getCharacter();
  return {
    hair: (seat * 5) % HAIR.length,
    mouth: (seat * 7) % 3,
    extra: [0, 1, 0, 2, 0, 0, 3, 0][(seat * 3) % 8],
  };
}

/** Your style: the character you chose, or the default look of your seat. */
export const yourStyle = () => styleForSeat(YOU);

/* ---------------- drawing ---------------- */

const seatOf = datum => (typeof datum === "number" ? datum : datum.seat);

/** Draw (or redraw) the extra on one face group. */
function drawExtra(face, extra) {
  const group = face.select(".extra");
  group.selectAll("*").remove();
  if (extra === 1) { // glasses
    for (const x of [-0.32, 0.32]) group.append("circle").attr("cx", x).attr("cy", -0.12).attr("r", 0.22);
    group.append("path").attr("d", "M-0.1,-0.12 L0.1,-0.12 M-0.54,-0.14 L-0.96,-0.26 M0.54,-0.14 L0.96,-0.26");
  }
  if (extra === 2) { // freckles
    for (const [x, y] of [[-0.55, 0.1], [-0.45, 0.2], [-0.62, 0.22], [0.55, 0.1], [0.45, 0.2], [0.62, 0.22]]) {
      group.append("circle").attr("class", "freckle").attr("cx", x).attr("cy", y).attr("r", 0.035);
    }
  }
  if (extra === 3) { // bandage
    group.append("path").attr("d", "M0.38,-0.62 L0.74,-0.42 M0.46,-0.72 L0.66,-0.32");
  }
  group.selectAll("circle, path")
    .attr("fill", "none").attr("vector-effect", "non-scaling-stroke").attr("stroke-linecap", "round");
}

/**
 * Apply a style to faces. With no `style`, each face uses styleForSeat().
 * @param selection d3 selection of face groups
 * @param {{hair:number, mouth:number, extra:number}} [style]
 */
export function applyFaceStyle(selection, style) {
  selection.each(function (datum) {
    const face = d3.select(this);
    const s = style ?? styleForSeat(seatOf(datum));
    const hair = HAIR[s.hair];
    face.select(".hair").attr("d", hair.path).attr("stroke-dasharray", hair.dash ?? null);
    face.select(".mouth").attr("d", MOUTHS[s.mouth].path);
    if (!face.select(".extra").empty()) drawExtra(face, s.extra);
  });
}

/**
 * Create one face per datum inside `parent`.
 * @param parent d3 selection (an <svg> or <g>)
 * @param {Array<number|{seat:number}>} data seat numbers, or objects with a `seat`
 * @param {{simple?: boolean}} [options] simple faces have no hair or extras (for tiny legends)
 * @returns d3 selection of the face groups; position them with a transform
 */
export function createFaces(parent, data, { simple = false } = {}) {
  const faces = parent.selectAll("g.face").data(data).join("g").attr("class", "face");
  const body = faces.append("g").attr("class", "face-body");
  body.append("circle").attr("class", "you-ring").attr("r", simple ? 1.6 : 1.5).attr("fill", "none").attr("opacity", 0);
  body.append("circle").attr("class", "head").attr("r", 1);
  if (!simple) {
    body.append("path").attr("class", "hair").attr("fill", "none");
    body.append("g").attr("class", "extra");
  }
  for (const x of [-0.32, 0.32]) {
    body.append("circle").attr("class", "eye").attr("cx", x).attr("cy", -0.12).attr("r", simple ? 0.14 : 0.1);
  }
  body.append("path").attr("class", "mouth").attr("fill", "none");
  body.selectAll("circle.head, circle.you-ring, path")
    .attr("vector-effect", "non-scaling-stroke").attr("stroke-linecap", "round").attr("stroke-linejoin", "round");

  if (simple) faces.select(".mouth").attr("d", MOUTHS[0].path);
  else applyFaceStyle(faces);
  return faces;
}

/**
 * Color, size and mark faces. `describe` returns the look of one face:
 * @param selection d3 selection of face groups
 * @param {(datum) => {
 *   size: number,          head radius in px
 *   color: string,         line color
 *   lineWidth?: number,
 *   fill?: string, fillOpacity?: number,
 *   dashed?: string,       dash the outline and fade the features (a child left out)
 *   opacity?: number,
 *   isYou?: boolean        draw the blue ring
 * }} describe
 */
export function paintFaces(selection, describe) {
  const youColor = token("--you");
  const paper = token("--paper");
  selection.each(function (datum) {
    const look = describe(datum);
    const face = d3.select(this);
    const lineWidth = look.lineWidth ?? 1.8;
    const featureOpacity = look.dashed ? 0.5 : 1;

    // Faces waiting for their pop-in animation keep scale(0) until it runs.
    if (!face.classed("is-waiting")) face.select(".face-body").attr("transform", `scale(${look.size})`);
    face.select(".head")
      .attr("stroke", look.color).attr("stroke-width", lineWidth)
      .attr("fill", look.fill ?? paper).attr("fill-opacity", look.fillOpacity ?? 1)
      .attr("stroke-dasharray", look.dashed ?? null);
    face.select(".hair").attr("stroke", look.color).attr("stroke-width", lineWidth * 0.9).attr("opacity", featureOpacity);
    face.selectAll(".extra path, .extra circle")
      .attr("stroke", look.color).attr("stroke-width", lineWidth * 0.75).attr("opacity", featureOpacity);
    face.selectAll(".extra .freckle").attr("fill", look.color).attr("stroke", "none");
    face.selectAll(".eye").attr("fill", look.color).attr("opacity", featureOpacity);
    face.select(".mouth").attr("stroke", look.color).attr("stroke-width", lineWidth).attr("opacity", featureOpacity);
    face.select(".you-ring").attr("stroke", youColor).attr("stroke-width", 3).attr("opacity", look.isYou ? 1 : 0);
    face.transition().duration(500).attr("opacity", look.opacity ?? 1);
  });
}

/** Position of seat `index` in a grid of `columns`, cells of `cell` px, offset by (x, y). */
export function gridPosition(index, columns, cell, x = 0, y = 0) {
  return [x + (index % columns) * cell + cell / 2, y + Math.floor(index / columns) * cell + cell / 2];
}
