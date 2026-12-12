import { photoFile, photos } from "./apartment";
import { languages, type Language } from "./i18n/languages";
import { property } from "./property";

// GitHub Pages supplies the complete URL, including any project subdirectory.
// The downloadable build uses the production domain by default.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const site = new URL(process.env.SITE_URL || property.siteUrl + basePath);
if (!["http:", "https:"].includes(site.protocol) || site.username || site.password ||
    site.search || site.hash || site.pathname.replace(/\/$/, "") !== basePath) {
  throw new Error("SITE_URL must contain the public origin and exactly NEXT_PUBLIC_BASE_PATH");
}
site.protocol = "https:";
export const home = site.origin + basePath + "/";
export const pageUrl = (language: Language) => home + language + "/";
export const alternates = {
  ...Object.fromEntries(languages.map(language => [language, pageUrl(language)])),
  "x-default": home,
};
export const photoUrls = photos.map(photo => home + photoFile(photo));
export const card = {
  url: home + "preslav-central-varna.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
};
export const locales: Record<Language, string> = {
  en: "en_GB", bg: "bg_BG", de: "de_DE", ru: "ru_RU",
  ro: "ro_RO", uk: "uk_UA", pl: "pl_PL", tr: "tr_TR", fr: "fr_FR",
};
