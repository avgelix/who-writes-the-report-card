/**
 * Entry point.
 *
 * Builds every act, registers each with the scroll step engine, and starts the page-wide
 * motion. Acts do not call each other; they share state through state.js events.
 *
 * Load order: D3 (a classic <script defer>) runs before this module, because deferred
 * scripts and modules execute in document order. Every module reads the global `d3`.
 */
import { $ } from "./lib/dom.js";
import { registerAct, startStepEngine } from "./scroll/steps.js";
import { startHeroMotion, startActTitleMotion } from "./scroll/motion.js";
import { drawDoodles } from "./draw/doodles.js";
import { createPrologue } from "./acts/prologue.js";
import { createSubjectsAct } from "./acts/act1-subjects.js";
import { createPlaceAct } from "./acts/act2-place.js";
import { createRoomAct } from "./acts/act3-room.js";
import { createFileAct } from "./acts/act4-file.js";
import { createGradesAct } from "./acts/act5-grades.js";
import { createGroupsAct } from "./acts/act6-groups.js";
import { createUncertaintyAct } from "./acts/act7-uncertainty.js";
import { createTooFewAct } from "./acts/act8-too-few.js";
import { createEpilogue } from "./acts/epilogue.js";

drawDoodles($("#doodles"));

const acts = [
  createPrologue(),
  createSubjectsAct(),
  createPlaceAct(),
  createRoomAct(),
  createFileAct(),
  createGradesAct(),
  createGroupsAct(),
  createUncertaintyAct(),
  createTooFewAct(),
  createEpilogue(),
];

for (const act of acts) registerAct(act.section, act.onStep);

// Charts read their colors from CSS tokens at draw time, so redraw when the system theme flips.
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => acts.forEach(act => act.redraw()));

startHeroMotion();
startActTitleMotion();
startStepEngine();
