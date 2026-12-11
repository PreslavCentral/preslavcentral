import Experience from "./experience";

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

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(apartment) }} />
      <Experience />
    </>
  );
}
