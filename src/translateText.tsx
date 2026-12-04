import { getCache, setCache } from "./cache";

let pendingMap: Record<string, Promise<string[]>> = {};

export const translateBatch = async (texts: string[], target: string ) => {
  if (!texts?.length) return [];

  const requestKey = `${target}-${texts.join("|")}`;
  if (pendingMap[requestKey]) return pendingMap[requestKey];

  const results: string[] = new Array(texts.length);
  const uniqueMap = new Map<string, number[]>();

  texts.forEach((text, i) => {
    if (!text || !text.trim() || !isNaN(Number(text))) {
      results[i] = text;
      return;
    }

    const clean = text.trim();
    const key = `${target}::${clean}`;
    const cached = getCache(key);

    if (cached) {
      results[i] = cached;
    } else {
      if (!uniqueMap.has(clean)) uniqueMap.set(clean, []);
      uniqueMap.get(clean)?.push(i);
    }
  });

  const uniqueTexts = Array.from(uniqueMap.keys());
  if (!uniqueTexts.length) return results;

  pendingMap[requestKey] = fetch(
    "http://laxmibhushan-001-site26.ltempurl.com/api/translates/bulk",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        texts: uniqueTexts,
        language: target
      })
    }
  )
    .then((res) => res.json())
    .then((data) => {
      const map = new Map<string, string>();

      data?.data?.forEach((item: any) => {
        map.set(item.originalText, item.translatedText);
      });

      uniqueTexts.forEach((text) => {
        const translated = map.get(text) || text;
        const key = `${target}::${text}`;

        setCache(key, translated);

        const indexes = uniqueMap.get(text) || [];
        indexes.forEach((i) => {
          results[i] = translated;
        });
      });

      return results;
    })
    .catch(() => texts)
    .finally(() => {

      delete pendingMap[requestKey];
    });

  return pendingMap[requestKey];
};