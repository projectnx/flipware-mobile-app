import { translateBatch } from "./translateText";

export const runGlobalTranslate = async (lang: string ) => {
  const root = document.getElementById("root") || document.body;

  // ✅ ENGLISH RESET
  if (lang === "en") {
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      null
    );

    let node: any;

    while ((node = walker.nextNode())) {
      if (node.__originalText) {
        node.nodeValue = node.__originalText;
      }

      // ✅ reset flag
      node.__translatedLang = null;
    }

    console.log("🔄 Reset to English");
    return;
  }

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    null
  );

  const textSet = new Set<string>();
  const nodeMap = new Map<string, Node[]>();

  let node: any;

  while ((node = walker.nextNode())) {
    const parent = node.parentElement;

    if (
  !parent ||
  parent.closest("script, style, svg, input, textarea") ||
  parent.closest("[data-no-translate]") // ✅ ADD THIS
)
  continue;

    let text = node.nodeValue?.replace(/\s+/g, " ").trim();

    if (!text || !isNaN(text) || text.length > 80) continue;

    // ✅ skip same lang (node level)
    if (node.__translatedLang === lang) continue;

    // ✅ store original once
    if (!node.__originalText) {
      node.__originalText = text;
    }

    const originalText = node.__originalText;

    textSet.add(originalText);

    if (!nodeMap.has(originalText)) {
      nodeMap.set(originalText, []);
    }

    const arr = nodeMap.get(originalText);

    // ✅ prevent duplicate node
    if (!arr.includes(node)) {
      arr.push(node);
    }
  }

  const texts = Array.from(textSet);
  if (!texts.length) return;

  const translatedList = await translateBatch(texts, lang );

  texts.forEach((text, i) => {
    const nodes = nodeMap.get(text) || [];

    nodes.forEach((n: any) => {
      if (n.__translatedLang === lang) return;

      n.nodeValue = translatedList[i];
      n.__translatedLang = lang; // ✅ mark node
    });
  });
};