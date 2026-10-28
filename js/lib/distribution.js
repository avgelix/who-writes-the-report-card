/**
 * Reading the national score distribution (Act 5 and the epilogue).
 *
 * NAEP publishes eight reference points for the 2024 grade 4 math distribution, not every
 * student's score (see NATIONAL_GRADE4_MATH_2024). Between two reference points we draw a
 * straight line. Positions between points are therefore close, but not exact; at the
 * reference points themselves they are exact. Outside the first and last point there is
 * nothing to interpolate, so values are clamped.
 */
import { NATIONAL_GRADE4_MATH_2024 } from "../data/naep.js";

const POINTS = NATIONAL_GRADE4_MATH_2024.referencePoints;
const FIRST = POINTS[0];
const LAST = POINTS[POINTS.length - 1];

/** Percent of 4th graders scoring below `score`. */
export function percentBelow(score) {
  if (score <= FIRST[0]) return FIRST[1];
  for (let i = 1; i < POINTS.length; i++) {
    const [x0, y0] = POINTS[i - 1];
    const [x1, y1] = POINTS[i];
    if (score <= x1) return y0 + ((y1 - y0) * (score - x0)) / (x1 - x0);
  }
  return LAST[1];
}

/** Percent of 4th graders scoring at or above `score`. */
export const percentAtOrAbove = score => 100 - percentBelow(score);

/** The score below which `percent` of 4th graders fall. */
export function scoreAtPercent(percent) {
  for (let i = 1; i < POINTS.length; i++) {
    const [x0, y0] = POINTS[i - 1];
    const [x1, y1] = POINTS[i];
    if (percent <= y1) return x0 + ((x1 - x0) * (percent - y0)) / (y1 - y0);
  }
  return LAST[0];
}

/** The range (in percent of students) where interpolation is possible. */
export const KNOWN_RANGE = { lowestPercent: FIRST[1], highestPercent: LAST[1], lowestScore: FIRST[0], highestScore: LAST[0] };
