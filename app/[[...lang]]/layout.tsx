import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/lora";
import "@fontsource-variable/lora/wght-italic.css";
import "../globals.css";
import { getMessages } from "../i18n/dictionaries";
import { slides } from "../apartment";
import { landscapeSizes, landscapeSources, portraitMedia, portraitSizes, portraitSources } from "../previews/variants";
import { property } from "../property";
import { alternates, card, locales, pageUrl } from "../site";
import { defaultLanguage, languages, languagePath } from "../i18n/languages";
import { getLanguage, type Route } from "./route-language";

export const viewport: Viewport = { themeColor: "#26362f" };
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ lang: [] }, ...languages.map(lang => ({ lang: [lang] }))];
}

export async function generateMetadata({ params }: Route): Promise<Metadata> {
  const lang = getLanguage(await params);
  const { meta, photos } = getMessages(lang);
  const url = pageUrl(lang);
  const preview = {
    title: meta.title,
    description: meta.summary,
    images: [{ ...card, alt: `${property.name} · ${photos[slides[0].id].alt}` }],
  };
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: url, languages: alternates },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      ...preview,
      url,
      siteName: property.name,
      type: "website",
      locale: locales[lang],
      alternateLocale: languages.filter(code => code !== lang).map(code => locales[code]),
    },
    twitter: { ...preview, card: "summary_large_image" },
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
        <link rel="preload" as="image" fetchPriority="high" media={portraitMedia}
          imageSrcSet={portraitSources(slides[0])} imageSizes={portraitSizes} />
        <link rel="preload" as="image" fetchPriority="high" media={`not all and ${portraitMedia}`}
          imageSrcSet={landscapeSources(slides[0])} imageSizes={landscapeSizes} />
      </head>
      <body>{children}</body>
    </html>
  );
}
