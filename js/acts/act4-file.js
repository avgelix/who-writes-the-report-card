/**
 * Act 4 · How you're described · "Your file fills up"
 *
 * A student file fills in field by field as the reader scrolls. Each field is colored by who
 * wrote it (you, your school, the program, or left blank), and a tally at the bottom counts them.
 * The "Your race" step lets the reader place themselves in the boxes each era offered.
 * That placement is never saved, not even in the reader's own browser.
 *
 * Steps 0 to 6 each add a group of fields (see data/student-file.js). Step 7 shows the finished file.
 */
import { $, $$, el, setText, prefersReducedMotion } from "../lib/dom.js";
import { FILE_FIELDS, FILE_SUMMARY_STEP, WRITERS, RACE_ERAS } from "../data/student-file.js";

export function createFileAct() {
  const section = $("#act-file");
  const list = $("#file-fields");

  /* ---------- the file ---------- */

  for (const field of FILE_FIELDS) {
    list.append(el("li", { class: `field writer-${field.writtenBy} is-pending` }, [
      el("span", { class: "field-mark", "aria-hidden": "true" }),
      el("span", { class: "field-text" }, [
        el("span", { class: "field-name", text: field.name }),
        el("span", { class: "field-value", text: field.value }),
      ]),
      el("span", { class: "field-writer", text: WRITERS[field.writtenBy] }),
    ]));
  }
  const rows = $$(".field", list);

  function onStep(step) {
    const counts = { you: 0, school: 0, program: 0, blank: 0 };
    let shown = 0;
    let firstNew = null;
    FILE_FIELDS.forEach((field, i) => {
      const visible = field.step <= step;
      const isNew = field.step === step && step < FILE_SUMMARY_STEP;
      rows[i].classList.toggle("is-pending", !visible);
      rows[i].classList.toggle("is-new", isNew);
      if (visible) { counts[field.writtenBy] += 1; shown += 1; }
      if (isNew && !firstNew) firstNew = rows[i];
    });

    setText("#file-count", `${shown} field${shown === 1 ? "" : "s"}`);
    for (const [writer, count] of Object.entries(counts)) setText(`#tally-${writer}`, count);

    // Keep the newest fields in view inside the scrolling file.
    if (firstNew) {
      list.scrollTo({ top: Math.max(0, firstNew.offsetTop - list.offsetTop - 8), behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
    if (step >= FILE_SUMMARY_STEP) {
      list.scrollTo({ top: 0 });
      setText("#file-summary",
        `Of ${shown} fields in your file, ${counts.you} came from you, ${counts.school} from your school, ` +
        `${counts.program} were decided by the program, and ${counts.blank} came back blank. ` +
        "The fields you wrote, you answered at nine.");
    }
    setText("#caption-file", step >= FILE_SUMMARY_STEP ? "Your complete file." : "New fields are highlighted.");
  }

  /* ---------- "Your race": the boxes each era offered ---------- */

  const erasContainer = $("#race-eras");
  const picks = RACE_ERAS.map(() => null);

  RACE_ERAS.forEach((era, eraIndex) => {
    const name = `race-era-${eraIndex}`;
    const titleId = `${name}-title`;
    const options = [...era.boxes, "None of these fit me"].map((box, boxIndex) => {
      const id = `${name}-${boxIndex}`;
      const input = el("input", { type: "radio", name, id, value: box, class: "visually-hidden" });
      input.addEventListener("change", () => {
        picks[eraIndex] = boxIndex === era.boxes.length ? "none" : box;
        describeEras();
      });
      return [input, el("label", { for: id, class: "era-option", text: box })];
    }).flat();

    erasContainer.append(el("div", { class: "era", role: "radiogroup", "aria-labelledby": titleId }, [
      el("p", { class: "era-title", id: titleId }, [
        el("span", { class: "kicker", text: era.era }),
        el("span", { class: `era-who writer-${era.answeredBy}`, text: era.label }),
      ]),
      ...options,
    ]));
  });

  /** Once all three eras are answered, reflect on what happened to the reader's box. */
  function describeEras() {
    if (picks.some(pick => pick == null)) return;
    const changed = new Set(picks).size > 1;
    const noFit = picks.includes("none");
    setText("#race-note",
      (noFit ? "For at least one era, no box fit you. " : "") +
      (changed
        ? "Your box changed across eras even though you didn't. "
        : "You found the same box each time, but after 2002 it was your school's answer that counted, not yours. ") +
      "NAEP still asks you, keeps your answer, and does not use it in its reports.");
  }

  onStep(FILE_SUMMARY_STEP);
  return { section, onStep, redraw() {} };
}
