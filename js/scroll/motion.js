/**
 * Scroll-linked motion that is not tied to a single act:
 *   - the opening title drifts up and fades as the reader starts scrolling,
 *     and the "Scroll to see more" cue disappears on the first scroll;
 *   - each act's title card fades in from below and fades out as it leaves the top.
 *
 * Section snapping itself is pure CSS (scroll-snap in css/story.css), so it rides the
 * browser's own scroll momentum.
 *
 * With reduced motion requested, the cue still hides but nothing moves.
 */
import { $, $$, prefersReducedMotion } from "../lib/dom.js";

const clamp01 = value => Math.max(0, Math.min(1, value));

/** The opening screen. */
export function startHeroMotion() {
  const title = $(".hero h1");
  const lede = $(".hero .lede");
  let hasScrolled = false;

  function update() {
    if (!hasScrolled && window.scrollY > 8) {
      hasScrolled = true;
      document.body.classList.add("has-scrolled");
    }
    if (prefersReducedMotion()) return;
    // 0 at the top of the page, 1 once the reader has scrolled 70% of a screen
    const progress = clamp01(window.scrollY / (window.innerHeight * 0.7));
    title.style.transform = `translateY(${-progress * 60}px) scale(${1 - progress * 0.06})`;
    title.style.opacity = String(1 - progress * 0.9);
    lede.style.transform = `translateY(${-progress * 30}px)`;
    lede.style.opacity = String(1 - progress);
  }

  window.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  update();
}

/**
 * Act title cards stay fully visible until their bottom edge reaches the top fifth of the
 * screen, then drift up and fade. Coming in from below they fade in over the bottom third.
 */
export function startActTitleMotion() {
  if (prefersReducedMotion()) return;
  const titles = $$(".act-title");

  function update() {
    const viewportHeight = window.innerHeight;
    for (const title of titles) {
      const box = title.getBoundingClientRect();
      if (box.bottom < -viewportHeight * 0.2 || box.top > viewportHeight * 1.2) continue;
      const leaving = clamp01(box.bottom / (viewportHeight * 0.22));          // 1 = not leaving yet
      const arriving = clamp01((viewportHeight - box.top) / (viewportHeight * 0.35)); // 1 = fully arrived
      const opacity = Math.min(leaving, arriving);
      title.style.opacity = String(opacity);
      title.style.transform =
        `translateY(${(1 - leaving) * -30 + (1 - arriving) * 24}px) scale(${1 - (1 - opacity) * 0.04})`;
    }
  }

  window.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  window.addEventListener("resize", update);
  update();
}
