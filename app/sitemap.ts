import type { MetadataRoute } from "next";
import { languages } from "./i18n/languages";
import { alternates, pageUrl, photoUrls } from "./site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return languages.map(language => ({
    url: pageUrl(language),
    alternates: { languages: alternates },
    images: photoUrls,
  }));
}
