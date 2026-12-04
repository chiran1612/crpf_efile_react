import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import en from "../locales/en.json";

export const SUPPORTED_LANGUAGES = ["en", "hi"];
export const DEFAULT_LANGUAGE = "en";
export const LANGUAGE_STORAGE_KEY = "crpf-language";

const reportedMissingKeys = new Set();

const reportMissingKey = (key) => {
  if (import.meta.env.DEV && !reportedMissingKeys.has(key)) {
    reportedMissingKeys.add(key);
    console.warn(`[i18n] Missing translation key: "${key}"`);
  }
};

/**
 * App-wide translation hook. Use this instead of react-i18next's useTranslation.
 *
 * - t(key) never throws and never returns undefined.
 * - If a key is missing in the current language, English is used.
 * - If it is missing in English too, the key itself is shown (and logged in dev).
 * - changeLanguage() only accepts supported languages and saves the choice.
 */
export function useAppTranslation() {
  const { t: i18nT, i18n } = useTranslation();

  const t = useCallback(
    (key, options) => {
      if (typeof key !== "string" || key.trim() === "") return "";
      try {
        const result = i18nT(key, options);
        if (typeof result === "string" && result !== key) return result;

        const english = i18n?.getFixedT?.(DEFAULT_LANGUAGE)?.(key, options);
        if (typeof english === "string" && english !== key) return english;
      } catch (error) {
        console.warn(`[i18n] Could not translate "${key}"`, error);
      }
      reportMissingKey(key);
      return key;
    },
    [i18nT, i18n]
  );

  const language = SUPPORTED_LANGUAGES.includes(i18n?.language)
    ? i18n.language
    : DEFAULT_LANGUAGE;

  const changeLanguage = useCallback(
    async (lang) => {
      if (!SUPPORTED_LANGUAGES.includes(lang)) {
        console.warn(`[i18n] Unsupported language: "${lang}"`);
        return false;
      }
      try {
        await i18n.changeLanguage(lang);
      } catch (error) {
        console.warn("[i18n] Language change failed", error);
        return false;
      }
      try {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      } catch {
        // Storage can be blocked (private mode); the choice still applies this session.
      }
      return true;
    },
    [i18n]
  );

  return useMemo(
    () => ({ t, i18n, language, changeLanguage, isHindi: language === "hi" }),
    [t, i18n, language, changeLanguage]
  );
}

export default useAppTranslation;

/* ---------- Table header labels ----------
 * Table headers come from two places: translation keys (e.g. "efile.table.subject")
 * or the English text itself (e.g. "Subject"). This maps English text back to its
 * key so a header can be shown in the current language. Unknown text is shown as-is.
 */
const normalizeLabel = (text) =>
  String(text)
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/[\s:*….]+$/, "");

const englishToKey = new Map();
Object.entries(en).forEach(([key, value]) => {
  const normalized = normalizeLabel(value);
  if (!englishToKey.has(normalized)) englishToKey.set(normalized, key);
});

export function useTableLabel() {
  const { t, i18n } = useAppTranslation();
  return useCallback(
    (text) => {
      if (typeof text !== "string" || text.trim() === "") return text ?? "";
      try {
        if (i18n?.exists?.(text)) return t(text);
        const key = englishToKey.get(normalizeLabel(text));
        if (key) return t(key);
      } catch {
        // fall through to the original text
      }
      return text;
    },
    [t, i18n]
  );
}
