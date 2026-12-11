import Experience from "../experience";
import { dictionaries } from "../i18n/dictionaries";
import { getLanguage, type Route } from "./route-language";

const apartment = {
  "@context": "https://schema.org",
  "@type": "Apartment",
  name: "Preslav Central Apartment",
  address: {
    "@type": "PostalAddress",
    streetAddress: "37 Preslav Street",
    addressLocality: "Varna",
    addressCountry: "BG",
  },
  numberOfBedrooms: 1,
  floorSize: { "@type": "QuantitativeValue", value: 60, unitCode: "MTK" },
  numberOfBathroomsTotal: 1,
  occupancy: { "@type": "QuantitativeValue", maxValue: 4 },
};

export default async function Home({ params }: Route) {
  const language = getLanguage(await params);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(apartment) }} />
      <Experience language={language} messages={dictionaries[language]} />
    </>
  );
}
