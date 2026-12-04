// Keeps the access token for this browser tab only (sessionStorage): closing the tab logs out.

const KEY = 'decisiondesk.token';

export const tokenStore = {
  get() {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    try {
      const { value, expiresAt } = JSON.parse(raw);
      if (Date.now() >= expiresAt) {
        sessionStorage.removeItem(KEY);
        return null;
      }
      return value;
    } catch {
      sessionStorage.removeItem(KEY);
      return null;
    }
  },
  set(value, expiresInSeconds) {
    const expiresAt = Date.now() + expiresInSeconds * 1000;
    sessionStorage.setItem(KEY, JSON.stringify({ value, expiresAt }));
  },
  clear() {
    sessionStorage.removeItem(KEY);
  },
};
