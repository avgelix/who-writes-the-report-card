/**
 * The scrollytelling step engine.
 *
 * Each act is a <section> whose text lives in an <ol class="steps"> of <li class="step">
 * cards, next to a sticky <figure>. As the reader scrolls, the step whose card has crossed
 * the "reading line" becomes active, and the act's figure is redrawn for that step.
 *
 * The reading line sits 60% down the screen on wide layouts. On the single-column phone
 * layout the sticky figure covers the top half, so the line moves down to 82%.
 *
 * Steps are numbered by their data-step attribute. Hidden steps (display: none) are skipped.
 */
import { $$, isSingleColumn } from "../lib/dom.js";
import { checkGates } from "../gates.js";

const acts = [];
let frameRequested = false;

/** Where the reading line is, in px from the top of the viewport. */
export const readingLine = () => window.innerHeight * (isSingleColumn() ? 0.82 : 0.6);

/**
 * Register one act with the engine.
 * @param {HTMLElement} section the act's <section>
 * @param {(step: number) => void} onStep called whenever the active step changes
 */
export function registerAct(section, onStep) {
  acts.push({ section, steps: $$(".steps > .step", section), onStep, current: null });
}

/** The active step of an act, or null before the reader has reached it. */
export function currentStep(section) {
  return acts.find(act => act.section === section)?.current ?? null;
}

/** Work out the active step of every act on screen. Runs at most once per animation frame. */
export function syncSteps() {
  frameRequested = false;
  const line = readingLine();
  const viewportHeight = window.innerHeight;
  checkGates(line);

  for (const act of acts) {
    const box = act.section.getBoundingClientRect();
    if (box.bottom < 0 || box.top > viewportHeight) continue;

    let active = null;
    for (const [index, step] of act.steps.entries()) {
      if (step.offsetParent === null) continue; // not rendered
      const card = step.querySelector(".card") ?? step;
      if (active === null || card.getBoundingClientRect().top < line) {
        active = { step, number: step.dataset.step != null ? Number(step.dataset.step) : index };
      }
    }
    if (!active) continue;

    act.steps.forEach(step => step.classList.toggle("is-active", step === active.step));
    if (act.current !== active.number) {
      act.current = active.number;
      act.onStep(active.number);
    }
  }
}

/** Start listening to scroll and resize. */
export function startStepEngine() {
  const request = () => {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(syncSteps);
  };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  syncSteps();
}
