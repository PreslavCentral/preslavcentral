import names from "./languages.json";

export type Language = keyof typeof names;
export const languages = Object.keys(names) as Language[];
export const languageName = names;
export const defaultLanguage: Language = "en";
export const languagePath = (language: Language) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${language}/`;
