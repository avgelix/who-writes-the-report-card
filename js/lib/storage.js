/**
 * Per-reader memory, kept in this browser only.
 *
 * Nothing the reader does on this page is sent anywhere. localStorage can be missing or
 * blocked (private windows, strict privacy settings), so every read and write is wrapped:
 * the page works the same without it, it just forgets between visits.
 */

const PREFIX = "who-writes-the-report-card:";

/** Read a saved value, or `fallback` when there is none or storage is unavailable. */
export function load(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Save a value. Fails silently when storage is unavailable. */
export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage blocked or full: keep going without memory */
  }
}
