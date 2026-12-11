import { notFound } from "next/navigation";
import { defaultLanguage, languages } from "../i18n/languages";

type Params = { lang?: string[] };
export type Route = { params: Promise<Params> };

export function getLanguage({ lang }: Params) {
  if (!lang?.length) return defaultLanguage;
  const code = languages.find(code => code === lang[0]);
  if (!code || lang.length !== 1) notFound();
  return code;
}
