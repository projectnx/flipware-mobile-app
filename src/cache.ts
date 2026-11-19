const memoryCache: Record<string, any> = {};

const TTL = 1000 * 60 * 60 * 24; // 24 hours

export const getCache = (key: string) => {
  // 🔥 Memory first
  if (memoryCache[key]) {
    return memoryCache[key].value;
  }

  // 🔥 LocalStorage fallback
  const stored = localStorage.getItem(key);
  if (!stored) return null;

  try {
    const parsed = JSON.parse(stored);

    // ❌ expired
    if (Date.now() > parsed.expiry) {
      localStorage.removeItem(key);
      return null;
    }

    memoryCache[key] = parsed;
    return parsed.value;

  } catch {
    return null;
  }
};

export const setCache = (key: string, value: string) => {
  const data = {
    value,
    expiry: Date.now() + TTL
  };

  memoryCache[key] = data;
  localStorage.setItem(key, JSON.stringify(data));
};