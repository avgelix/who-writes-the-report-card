/* global d3 */
/**
 * Prologue · "You are a 9 year old"
 *
 * Introduces the crowd of 100 faces that returns throughout the story, with your face in blue.
 * The reader can restyle their own face with the character chooser next to the title.
 *
 * Steps
 *   0  only your face is visible
 *   1  the whole crowd appears around you
 *   2  "one report card for the nation, one file for each of you"
 */
import { $, el, setText, token, prefersReducedMotion } from "../lib/dom.js";
import { YOU, RANK, CROWD_SIZE, on, setCharacter } from "../state.js";
import {
  HAIR, MOUTHS, EXTRAS, createFaces, paintFaces, applyFaceStyle, gridPosition, yourStyle,
} from "../draw/faces.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const CAPTIONS = [
  "You.",
  "100 students in the sample. You are the blue face.",
  "One report card for the nation. One file for each of you.",
];

export function createPrologue() {
  const section = $("#prologue");
  const crowdSvg = d3.select("#crowd-prologue");
  const crowd = createFaces(crowdSvg, d3.range(CROWD_SIZE))
    .attr("transform", seat => `translate(${gridPosition(seat, 10, 48, 20, 20)})`);
  let step = 1;

  function onStep(next) {
    step = next;
    const you = token("--you");
    const ink = token("--ink-soft");
    const paper = token("--paper");
    paintFaces(crowd, seat => {
      const isYou = seat === YOU;
      return {
        size: isYou ? 16 : 13.5,
        color: isYou ? you : ink,
        lineWidth: isYou ? 2.6 : 1.6,
        fill: isYou ? you : paper,
        fillOpacity: isYou ? 0.15 : 1,
        opacity: isYou ? 1 : step === 0 ? 0.06 : 0.6,
      };
    });
    setText("#caption-prologue", CAPTIONS[step]);
  }

  const chooser = createCharacterChooser();
  onStep(step);
  popInWhenVisible(crowd);

  on("character", () => {
    applyFaceStyle(crowd);
    onStep(step);
    chooser.refresh();
  });

  return {
    section,
    onStep,
    redraw() { chooser.refresh(); onStep(step); },
  };
}

/**
 * The first time the crowd scrolls into view, your face appears, then the other 99 pop in
 * one by one in a scattered order, like a classroom filling up. Plays once.
 */
function popInWhenVisible(crowd) {
  if (prefersReducedMotion()) return;
  crowd.classed("is-waiting", true).select(".face-body").attr("transform", "scale(0)");
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    crowd.classed("is-waiting", false).select(".face-body")
      .transition()
      .delay(seat => (seat === YOU ? 0 : 120 + RANK[seat] * 9))
      .duration(420)
      .ease(d3.easeBackOut.overshoot(2))
      .attr("transform", seat => `scale(${seat === YOU ? 16 : 13.5})`);
  }, { threshold: 0.25 });
  observer.observe($("#crowd-prologue"));
}

/**
 * "Choose your character": three radio groups (hair, mouth, extras). Each option is drawn as
 * your face wearing that option, so the reader sees the result before choosing.
 * The chosen character is remembered in this browser.
 */
function createCharacterChooser() {
  const parts = [
    { part: "hair", options: HAIR },
    { part: "mouth", options: MOUTHS },
    { part: "extra", options: EXTRAS },
  ];
  const swatches = []; // { svg, input, part, index }

  for (const { part, options } of parts) {
    const group = $(`#choose-${part}`);
    options.forEach((option, index) => {
      const id = `choose-${part}-${index}`;
      const input = el("input", { type: "radio", name: `character-${part}`, id, value: String(index), class: "visually-hidden" });
      input.addEventListener("change", () => setCharacter({ ...yourStyle(), [part]: index }));
      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("viewBox", "-16 -17.5 32 32");
      svg.setAttribute("aria-hidden", "true");
      const label = el("label", { for: id, class: "swatch", title: option.name }, [svg, el("span", { class: "visually-hidden", text: option.name })]);
      group.append(input, label);
      swatches.push({ svg, input, part, index });
    });
  }

  function drawFace(svgElement, style, look) {
    const svg = d3.select(svgElement);
    svg.selectAll("*").remove();
    const faces = createFaces(svg.append("g"), [YOU]);
    applyFaceStyle(faces, style);
    paintFaces(faces, () => look);
  }

  function refresh() {
    const current = yourStyle();
    const ink = token("--ink");
    for (const { svg, input, part, index } of swatches) {
      input.checked = current[part] === index;
      drawFace(svg, { ...current, [part]: index }, { size: 9, color: ink, lineWidth: 1.4 });
    }
    drawFace($("#your-face"), current, { size: 22, color: token("--you"), lineWidth: 2.4, fill: token("--you"), fillOpacity: 0.12 });
  }

  refresh();
  return { refresh };
}
