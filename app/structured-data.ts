import { directions, providers } from "./apartment";
import { languages, type Language } from "./i18n/languages";
import type { Messages } from "./i18n/messages";
import { property } from "./property";
import { home, pageUrl, photoUrls } from "./site";

export function structuredData(language: Language, { meta, items }: Messages) {
  const url = pageUrl(language);
  const websiteId = home + "#website";
  const apartmentId = home + "#apartment";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: property.name,
        url: home,
        inLanguage: languages,
      },
      {
        "@type": "WebPage",
        "@id": url + "#webpage",
        url,
        name: meta.title,
        description: meta.description,
        inLanguage: language,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": apartmentId },
        primaryImageOfPage: { "@type": "ImageObject", url: photoUrls[0] },
      },
      {
        "@type": "Apartment",
        "@id": apartmentId,
        name: property.name,
        url,
        description: meta.description,
        accommodationCategory: meta.category,
        address: { "@type": "PostalAddress", ...property.address },
        geo: { "@type": "GeoCoordinates", ...property.geo },
        hasMap: directions,
        numberOfBedrooms: property.bedrooms,
        numberOfBathroomsTotal: property.bathrooms,
        occupancy: { "@type": "QuantitativeValue", maxValue: property.maxGuests, unitCode: "C62" },
        floorSize: { "@type": "QuantitativeValue", value: property.floorAreaM2, unitCode: "MTK" },
        bed: property.beds.map(bed => ({ "@type": "BedDetails", ...bed })),
        amenityFeature: Object.entries(items).filter(([key]) => key !== "beds").map(([key, item]) => ({
          "@type": "LocationFeatureSpecification",
          name: item.title,
          description: item.detail,
          value: key === "terrace" ? property.balconies : true,
        })),
        image: photoUrls,
        sameAs: providers.map(provider => provider.url),
      },
    ],
  };
}
