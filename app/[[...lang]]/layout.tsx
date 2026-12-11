import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/newsreader/standard.css";
import "@fontsource-variable/newsreader/standard-italic.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/lora";
import "@fontsource-variable/lora/wght-italic.css";
import "../globals.css";
import { dictionaries } from "../i18n/dictionaries";
import { defaultLanguage, languages, languagePath } from "../i18n/languages";
import { getLanguage, type Route } from "./route-language";

export const viewport: Viewport = { themeColor: "#26362f" };
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: [] }, ...languages.map(lang => ({ lang: [lang] }))];
}

export async function generateMetadata({ params }: Route): Promise<Metadata> {
  const lang = getLanguage(await params);
  const { meta } = dictionaries[lang];
  const base = process.env.SITE_URL?.replace(/\/$/, "");
  const url = (code: string) => `${base}/${code}/`;
  return {
    title: `Preslav Central Apartment | ${meta.area}`,
    description: meta.description,
    openGraph: {
      title: `Preslav Central Apartment · ${meta.city}`,
      description: meta.summary,
      type: "website",
      locale: lang,
    },
    alternates: base ? {
      canonical: url(lang),
      languages: {
        ...Object.fromEntries(languages.map(code => [code, url(code)])),
        "x-default": base + "/",
      },
    } : undefined,
  };
}

// Run before the cover is painted. Only the unprefixed landing page negotiates
// a language. A shared link or a manual choice always opens as requested.
const destinations = Object.fromEntries(languages.map(code => [code, languagePath(code)]));
const chooseLanguage = `(() => {
  const paths = ${JSON.stringify(destinations)};
  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of preferences) {
    const code = tag?.toLowerCase().split("-")[0];
    if (!Object.hasOwn(paths, code)) continue;
    if (code !== "${defaultLanguage}") location.replace(paths[code] + location.search + location.hash);
    break;
  }
})();`;

export default async function Layout({ children, params }: Route & { children: ReactNode }) {
  const route = await params;
  return (
    <html lang={getLanguage(route)}>
      <head>
        {!route.lang?.length && <script id="choose-language" dangerouslySetInnerHTML={{ __html: chooseLanguage }} />}
      </head>
      <body>{children}</body>
    </html>
  );
}
