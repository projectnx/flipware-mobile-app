import { clearAuthSession } from "./mobileStorage";

type Listener = () => void;

let listeners: Listener[] = [];
let isHandling = false;

export const SESSION_EXPIRED_REDIRECT_MS = 5000;

const PUBLIC_AUTH_PATHS = new Set([
  "/",
  "/home",
  "/login",
  "/reset-password",
  "/vendor-application",
  "/customer-application",
]);

const wipeAuthStorageSync = () => {
  try {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userData");
    localStorage.removeItem("token");
    localStorage.removeItem("CapacitorStorage.authToken");
    localStorage.removeItem("CapacitorStorage.userData");
    localStorage.removeItem("CapacitorStorage.token");
  } catch {}
  try {
    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("userData");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("expiryWarningDismissed");
  } catch {}
};

/** Subscribe to session-expired events (used by the modal component). */
export const onSessionExpired = (listener: Listener) => {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
};

/** Clear stored credentials (localStorage, sessionStorage & Capacitor Preferences) and fire the session-expired popup. */
export const triggerSessionExpired = (redirectPath: string = "/login") => {
  wipeAuthStorageSync();
  const clearPromise = clearAuthSession().catch(() => {});

  const currentPath =
    typeof window !== "undefined" ? window.location.pathname : "";

  // Do not show session-expired modal if the user is already on a public/login page
  if (PUBLIC_AUTH_PATHS.has(currentPath)) {
    return;
  }

  // Guard so parallel failing requests don't stack popups / timers.
  if (isHandling) return;
  isHandling = true;

  listeners.forEach((listener) => {
    try {
      listener();
    } catch {}
  });

  setTimeout(async () => {
    wipeAuthStorageSync();
    await clearPromise;
    isHandling = false;
    window.location.replace(redirectPath);
  }, SESSION_EXPIRED_REDIRECT_MS);
};

/** True while the popup is showing (so we don't fire it twice). */
export const isSessionExpiredHandling = () => isHandling;
