import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import hi from "./locales/hi.json";

export const LANGUAGE_STORAGE_KEY = "crpf-language";

const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
  },
  lng: savedLanguage === "hi" ? "hi" : "en",
  fallbackLng: "en",
  // Keys are flat strings like "efile.note.pagination.loadMore", so don't split on "."
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false, prefix: "{{", suffix: "}}" },
});

export default i18n;
