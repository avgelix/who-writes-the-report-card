/**
 * Reader state: who "you" are in the crowd, and the choices you make along the way.
 *
 * Everything here stays in this browser (see lib/storage.js). Modules talk to each other
 * through three small events instead of calling each other directly:
 *   "answers"   a choice was locked in (Acts 1, 3, 5, 7) -> the epilogue redraws
 *   "character" the reader restyled their face -> every crowd of faces redraws
 *   "state"     the reader picked a different U.S. state -> Acts 2 and 8 follow
 */
import { load, save } from "./lib/storage.js";
import { seededRandom } from "./lib/random.js";

/* ---------------- events ---------------- */

const listeners = new Map();

/** Subscribe to one of the events listed above. */
export function on(event, handler) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(handler);
}

function emit(event, detail) {
  listeners.get(event)?.forEach(handler => handler(detail));
}

/* ---------------- you, in the crowd ---------------- */

/** Every crowd on the page has 100 faces, each standing for 1% of students. */
export const CROWD_SIZE = 100;

/** Your seat in the crowd. Chosen at random on the first visit, then remembered. */
export const YOU = (() => {
  let seat = load("seat");
  if (typeof seat !== "number" || seat < 0 || seat >= CROWD_SIZE) {
    seat = Math.floor(Math.random() * CROWD_SIZE);
    save("seat", seat);
  }
  return seat;
})();

/**
 * A fixed shuffle of the 100 seats. RANK[seat] is that seat's place in line, 0 to 99.
 * Act 3 leaves out the lowest ranks first, so the same faces are left out on every visit,
 * and whether YOU are left out depends only on your seat.
 */
export const RANK = (() => {
  const random = seededRandom(7);
  const order = Array.from({ length: CROWD_SIZE }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const rank = [];
  order.forEach((seat, place) => { rank[seat] = place; });
  return rank;
})();

/* ---------------- your character ---------------- */

let character = load("character");

/** Your chosen face ({hair, mouth, extra} indexes), or null if you have not chosen. */
export const getCharacter = () => character;

export function setCharacter(next) {
  character = next;
  save("character", next);
  emit("character", next);
}

/* ---------------- your state ---------------- */

let selectedState = load("state", "TX");

/** The U.S. state the reader picked in Act 2 or Act 8 (postal code). */
export const getSelectedState = () => selectedState;

export function setSelectedState(code) {
  if (code === selectedState) return;
  selectedState = code;
  save("state", code);
  emit("state", code);
}

/* ---------------- your answers ---------------- */

/**
 * The choices the epilogue compares with the real numbers.
 * `afterReveal` marks a choice made after the reader had already seen the answer
 * (they scrolled past the gate first; see gates.js).
 */
export const answers = Object.assign(
  {
    subjects: [],          // Act 1: five subject ids
    exclusionGuess: null,  // Act 3: students left out per 100 in 1992
    proficientLine: null,  // Act 5: the score where you would start "proficient"
    stateCalls: { tries: 0, matched: 0 }, // Act 7: your calls vs. NAEP's significance calls
    afterReveal: {},       // { subjects?: true, exclusion?: true, proficient?: true }
  },
  load("answers", {}),
);

/** Merge `patch` into the answers, save them and tell listeners. */
export function updateAnswers(patch) {
  Object.assign(answers, patch);
  save("answers", answers);
  emit("answers", answers);
}
