/**
 * Small DOM helpers shared by every module.
 */

/** First element matching `selector` inside `root` (the document by default). */
export const $ = (selector, root = document) => root.querySelector(selector);

/** Every element matching `selector` inside `root`, as a real array. */
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/**
 * Read a design token (a CSS custom property on :root) as the browser resolves it right now.
 * Charts call this at draw time so they follow light and dark mode.
 * @param {string} name for example "--ink"
 */
export const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** True when the reader has asked their system for less motion. */
export const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True on the single-column (phone) layout. Must match the breakpoint in css/story.css. */
export const isSingleColumn = () => matchMedia("(max-width: 820px)").matches;

/** Set an element's text, or do nothing if the element is missing. */
export function setText(selector, text) {
  const element = typeof selector === "string" ? $(selector) : selector;
  if (element) element.textContent = text;
}

/**
 * Build an element with attributes and children in one call.
 * @param {string} tag
 * @param {Record<string, string|boolean>} [attributes] `text` sets textContent; `class` sets className
 * @param {Array<Node|string>} [children]
 */
export function el(tag, attributes = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value === false || value == null) continue;
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value === true ? "" : value);
  }
  for (const child of children) node.append(child);
  return node;
}

/** Fill a <select> with options from [value, label] pairs. */
export function fillSelect(select, pairs) {
  for (const [value, label] of pairs) select.append(el("option", { value, text: label }));
}
