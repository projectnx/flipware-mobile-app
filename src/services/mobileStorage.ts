import { Preferences } from "@capacitor/preferences";

const AUTH_TOKEN_KEY = "authToken";
const USER_DATA_KEY = "userData";

export const mobileStorage = {
  async setString(key: string, value: string) {
    await Preferences.set({ key, value });
    localStorage.setItem(key, value);
    sessionStorage.setItem(key, value);
  },

  async getString(key: string) {
    const { value } = await Preferences.get({ key });

    if (value !== null) {
      localStorage.setItem(key, value);
      sessionStorage.setItem(key, value);
      return value;
    }

    const legacyValue = localStorage.getItem(key) ?? sessionStorage.getItem(key);
    if (legacyValue !== null) {
      await Preferences.set({ key, value: legacyValue });
      localStorage.setItem(key, legacyValue);
      sessionStorage.setItem(key, legacyValue);
    }

    return legacyValue;
  },

  async remove(key: string) {
    await Preferences.remove({ key });
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  },
};

export const saveAuthSession = async (token: string, userData: unknown) => {
  await Promise.all([
    mobileStorage.setString(AUTH_TOKEN_KEY, token),
    mobileStorage.setString(USER_DATA_KEY, JSON.stringify(userData)),
  ]);
};

export const getAuthSession = async () => {
  const [token, userData] = await Promise.all([
    mobileStorage.getString(AUTH_TOKEN_KEY),
    mobileStorage.getString(USER_DATA_KEY),
  ]);

  return { token, userData };
};

export const clearAuthSession = async () => {
  await Promise.all([
    mobileStorage.remove(AUTH_TOKEN_KEY),
    mobileStorage.remove(USER_DATA_KEY),
    mobileStorage.remove("token"),
  ]);
  try {
    localStorage.removeItem("CapacitorStorage.authToken");
    localStorage.removeItem("CapacitorStorage.userData");
    localStorage.removeItem("CapacitorStorage.token");
    sessionStorage.removeItem("expiryWarningDismissed");
  } catch {
    // ignore storage access issues
  }
};
