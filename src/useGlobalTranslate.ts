import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { runGlobalTranslate } from "./translateService";

const GlobalTranslate = () => {
  const { i18n } = useTranslation();
  const location = useLocation();


useEffect(() => {
  runGlobalTranslate(i18n.language );
}, [i18n.language, location.pathname]);

  // ✅ Controlled observer (NO SPAM)
 useEffect(() => {
  let timeout: any;

  const observer = new MutationObserver(() => {
    clearTimeout(timeout);

    timeout = setTimeout(() => {
      runGlobalTranslate(i18n.language );
    }, 500);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  return () => observer.disconnect();
}, [i18n.language]);

  return null;
};

export default GlobalTranslate;