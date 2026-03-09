import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import ar from "./ar.json";

const resources = {
	ar: { translation: ar },
	en: { translation: en },
};

const defaultLocale = "ar";
const storedLocale = localStorage.getItem("locale");
const locale = storedLocale || defaultLocale;

export const applyDir = (activeLocale: string) => {
	const html = document.documentElement;
	html.lang = activeLocale;
	html.dir = activeLocale === "ar" ? "rtl" : "ltr";
};

i18n.use(initReactI18next).init({
	resources,
	lng: locale,
	fallbackLng: defaultLocale,
	supportedLngs: ["ar", "en"],
	load: "languageOnly",
	interpolation: {
		escapeValue: false,
	},
});

applyDir(i18n.resolvedLanguage ?? i18n.language);
i18n.on("languageChanged", applyDir);

export default i18n;
