/**
 * Act 2 · Where you live · 'Which "you" gets counted?'
 *
 * The same test is reported for several places at once. The figure is a set of nested
 * boxes (nation, state, district, state without the district) that light up step by step.
 * The reader's chosen state fills in the names.
 *
 * Steps
 *   0  the nation
 *   1  your state
 *   2  your city district, if NAEP measures one, and your state without it
 *   3  places with their own code (territories, military base schools)
 *   4  regions: a label with two definitions, not a place
 */
import { $, $$, setText, fillSelect } from "../lib/dom.js";
import { STATES, DISTRICTS_BY_STATE, stateName } from "../data/naep.js";
import { getSelectedState, setSelectedState, on } from "../state.js";

/** Which boxes are lit at each step. */
const LIT_AT_STEP = [
  ["nation"],
  ["nation", "state"],
  ["nation", "state", "district", "rest"],
  ["other"],
  ["regions"],
];

const CAPTIONS = [
  "One result for the whole country.",
  "Your state's result.",
  "District, state, and state without the district: three results that share students.",
  "Codes exist; results vary.",
  "Two definitions of the same word.",
];

export function createPlaceAct() {
  const section = $("#act-place");
  const select = $("#place-state");
  let step = 1;

  fillSelect(select, STATES);
  select.value = getSelectedState();
  select.addEventListener("change", () => setSelectedState(select.value));
  on("state", code => { select.value = code; describeState(); });

  /** Fill the boxes and the step text with the reader's state and its districts. */
  function describeState() {
    const code = getSelectedState();
    const name = stateName(code);
    const districts = DISTRICTS_BY_STATE[code];
    const many = districts && districts.length > 1;

    setText("#place-state-name", name);
    setText("#place-district-name", districts ? districts.join(" · ") : "No separately measured district");
    setText("#place-district-note", districts
      ? `Measured on its own. A student here is counted in the district and in ${name}.`
      : `None of ${name}'s districts is one of the 28 measured on their own.`);
    setText("#place-rest-name", districts
      ? `${name}, without ${many ? "those districts" : districts[0]}`
      : `${name} has no separate "without the city" result`);
    setText("#place-district-step", districts
      ? `${name} has ${many ? `${districts.length} districts` : "a district"} measured on its own: ${districts.join(", ")}. ` +
        `If you go to school there, you are counted twice, once in the district and once in ${name}. ` +
        `${name} is also reported without ${many ? "each district" : "it"}.`
      : `28 big-city districts are measured on their own. None is in ${name}, so here your state result is the closest line to you. Try Texas or Florida to see a state with several.`);
  }

  function onStep(next) {
    step = next;
    const lit = LIT_AT_STEP[step] ?? [];
    for (const box of $$("[data-place]", section)) box.classList.toggle("is-lit", lit.includes(box.dataset.place));
    setText("#caption-place", CAPTIONS[step]);
  }

  describeState();
  onStep(step);
  return { section, onStep, redraw() {} };
}
