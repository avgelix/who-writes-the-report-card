/**
 * A small seeded random number generator (Park–Miller "minimal standard").
 *
 * Used wherever the page needs randomness that looks the same on every visit:
 * the order in which faces are left out in Act 3, and the wobble in the hand-drawn doodles.
 * Same seed, same sequence.
 *
 * @param {number} seed any positive integer
 * @returns {() => number} a function returning numbers in (0, 1)
 */
export function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
