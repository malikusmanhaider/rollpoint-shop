const UTM_STORAGE_KEY = 'qarvan_utm';
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

export function captureUtmParams() {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const found = {};
    let hasUtm = false;

    for (const key of UTM_KEYS) {
      const val = params.get(key);
      if (val && val.trim()) {
        found[key] = val.trim().slice(0, 120);
        hasUtm = true;
      }
    }

    if (hasUtm) {
      const payload = {
        ...found,
        landingPath: (window.location.pathname + window.location.search).slice(0, 240),
        referrer: (document.referrer || '').slice(0, 240),
        capturedAt: new Date().toISOString(),
      };
      localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(payload));
      return payload;
    }

    return getSavedUtmParams();
  } catch {
    return null;
  }
}

export function getSavedUtmParams() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

