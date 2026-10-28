/**
 * "Choose before you see."
 *
 * Three moments ask the reader to commit before the answer appears:
 *   subjects    Act 1, pick five subjects before seeing what NAEP tested
 *   exclusion   Act 3, guess how many were left out before seeing it
 *   proficient  Act 5, draw your own "proficient" line before seeing the real one
 *
 * While a gate is closed, CSS hides the answer (the gated element gets a class).
 * A gate opens in one of two ways:
 *   1. the reader locks in a choice, or
 *   2. the reader keeps scrolling past the point where the answer would appear.
 * In case 2 the choice stays open: the reader can always scroll back and choose.
 * A choice made after the answer was seen is recorded with `afterReveal` (see state.js).
 */

const gates = new Map();

/**
 * @param {string} name one of "subjects", "exclusion", "proficient"
 * @param {object} gate
 * @param {() => boolean} gate.isAnswered     has the reader locked in a choice?
 * @param {Element} gate.target               element that receives `className` while closed
 * @param {string} gate.className             class that hides the answer
 * @param {() => Element|null} gate.boundary  scrolling this element's top past the reading line opens the gate
 * @param {() => void} [gate.onScrolledPast]  called once when case 2 happens
 */
export function registerGate(name, gate) {
  gates.set(name, { ...gate, scrolledPast: false });
  refreshGates();
}

/** Has the reader already seen this answer without choosing first? */
export const wasScrolledPast = name => gates.get(name)?.scrolledPast === true;

/** Is the answer visible (chosen, or scrolled past)? */
export function isOpen(name) {
  const gate = gates.get(name);
  return !gate || gate.isAnswered() || gate.scrolledPast;
}

/** Re-apply the "hidden" class on every gate. Call after an answer is locked in. */
export function refreshGates() {
  for (const [name, gate] of gates) gate.target.classList.toggle(gate.className, !isOpen(name));
}

/**
 * Called on every scroll frame by the step engine.
 * @param {number} readingLine distance from the top of the viewport, in px
 */
export function checkGates(readingLine) {
  for (const [name, gate] of gates) {
    if (isOpen(name)) continue;
    const boundary = gate.boundary();
    if (boundary && boundary.getBoundingClientRect().top < readingLine) {
      gate.scrolledPast = true;
      gate.onScrolledPast?.();
      refreshGates();
    }
  }
}
