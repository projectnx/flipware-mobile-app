// src/services/sessionExpiry.ts
// Central place that decides WHEN a session is considered expired.
// api.ts (401 responses) and AuthContext (logout) both call this.
// It shows a popup for 5 seconds, then hard-redirects to /login.

type Listener = () => void;

let listeners: Listener[] = [];
let isHandling = false;

export const SESSION_EXPIRED_REDIRECT_MS = 5000;

/** Subscribe to session-expired events (used by the modal component). */
export const onSessionExpired = (listener: Listener) => {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
};

/** Clear stored credentials and fire the session-expired popup. */
export const triggerSessionExpired = (redirectPath: string = "/login") => {
  // Do not show session-expired modal if the user is already on the login or landing page
  if (typeof window !== "undefined" && (window.location.pathname === "/login" || window.location.pathname === "/")) {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userData");
    return;
  }

  // Guard so parallel failing requests don't stack popups / timers.
  if (isHandling) return;
  isHandling = true;

  // Wipe auth data immediately so no further request carries a dead token.
  localStorage.removeItem("authToken");
  localStorage.removeItem("userData");

  listeners.forEach((listener) => listener());

  setTimeout(() => {
    isHandling = false;
    window.location.href = redirectPath;
  }, SESSION_EXPIRED_REDIRECT_MS);
};

/** True while the popup is showing (so we don't fire it twice). */
export const isSessionExpiredHandling = () => isHandling;
