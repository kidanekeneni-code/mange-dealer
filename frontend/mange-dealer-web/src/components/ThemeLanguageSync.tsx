"use client";

import { useEffect } from "react";
import { getHtmlLang, useLanguage } from "../lib/i18n";
import { applyThemeToDocument, useTheme } from "../lib/theme";

export default function ThemeLanguageSync() {
  const [theme] = useTheme();
  const [language] = useLanguage();

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = getHtmlLang(language);
    }
  }, [language]);

  return null;
}
