/**
 * Lightweight in-memory TTL cache for public read-heavy API responses.
 * Automatically invalidated whenever admin/review write routes mutate data.
 */

const store = new Map();

const cache = {
  /**
   * Retrieve cached value if present and not expired.
   * @param {string} key
   * @returns {*|null}
   */
  get(key) {
    const entry = store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      store.delete(key);
      return null;
    }
    return entry.value;
  },

  /**
   * Store value with a TTL in milliseconds (default 60s).
   * @param {string} key
   * @param {*} value
   * @param {number} ttlMs
   */
  set(key, value, ttlMs = 60000) {
    store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs
    });
  },

  /**
   * Delete all cached keys matching a prefix (or clear all if no prefix).
   * @param {string} [prefix]
   */
  invalidate(prefix) {
    if (!prefix) {
      store.clear();
      return;
    }
    for (const key of store.keys()) {
      if (key.startsWith(prefix)) {
        store.delete(key);
      }
    }
  }
};

module.exports = cache;
