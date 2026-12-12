import type { Language } from "./languages";
import { property } from "../property";
import en from "./en.json";
import bg from "./bg.json";
import de from "./de.json";
import ru from "./ru.json";
import ro from "./ro.json";
import uk from "./uk.json";
import pl from "./pl.json";
import tr from "./tr.json";
import fr from "./fr.json";

const dictionaries = {
  en, bg, de, ru, ro, uk, pl, tr, fr,
} satisfies Record<Language, typeof en>;

const faqGroups = [
  ["apartment", ["suitability", "capacity", "sleeping", "privacy", "floor", "families"]],
  ["amenities", ["wifi", "climate", "kitchen", "linen", "household"]],
  ["rules", ["checkTimes", "checkIn", "parking", "pets", "smoking"]],
] as const;

// Resolve counts and availability at build time. Only the current layout
// and the requested language cross the boundary to the client.
export function getMessages(language: Language) {
  const { expanded, ...copy } = dictionaries[language];
  const { maxGuests, bedrooms, bathrooms, floorAreaM2, secondBedroomAvailable: open } = property;
  const rules = new Intl.PluralRules(language);
  function count(n: number, forms: typeof en.hero.guests) {
    const form = rules.select(n);
    return `${n} ${form === "one" || form === "few" ? forms[form] : forms.other}`;
  }
  function fill(template: string) {
    return template
      .replaceAll("{guests}", String(maxGuests))
      .replaceAll("{area}", String(floorAreaM2))
      .replaceAll("{wifiSpeed}", `${property.wifiMbps} Mbps`)
      .replaceAll("{checkIn}", property.checkInTime)
      .replaceAll("{checkOut}", property.checkOutTime)
      .replaceAll("{name}", property.name);
  }
  const meta = open ? expanded : copy.meta;
  // Visit Varna publishes the street's history in a subset of our languages.
  const streetLanguage = ["bg", "de", "ro"].includes(language) ? language : "en";
  const answers: Partial<Record<keyof typeof en.faq.items, string>> = open ? expanded.faq : {};
  const items = {
    ...copy.items,
    wifi: {
      ...copy.items.wifi,
      detail: fill(copy.items.wifi.detail),
    },
  };
  return {
    ...copy,
    copyright: fill(copy.copyright).replace("{year}", String(new Date().getUTCFullYear())),
    meta: {
      title: `${property.name} | ${meta.title}`,
      description: fill(meta.description),
      summary: fill(meta.summary),
      category: copy.meta.category,
    },
    hero: {
      ...copy.hero,
      guests: count(maxGuests, copy.hero.guests),
      bedroom: count(bedrooms, copy.hero.bedroom),
      bathroom: count(bathrooms, copy.hero.bathroom),
    },
    introduction: {
      description: fill(copy.introduction.description),
      street: {
        label: copy.introduction.street,
        href: `https://visit.varna.bg/${streetLanguage}/ulica_preslav.html`,
        language: streetLanguage,
      },
    },
    amenities: { ...copy.amenities, description: fill(copy.amenities.description) },
    faq: {
      eyebrow: copy.faq.eyebrow,
      title: copy.faq.title,
      blueZone: {
        label: copy.faq.items.parking.blueZone,
        href: language === "bg" ? "https://varnaparking.bg/за-синя-зона/" : "https://varnaparking.bg/en/blue-zone/",
        language: language === "bg" ? "bg" : "en",
      },
      groups: faqGroups.map(([key, ids]) => ({
        key,
        title: copy.faq.groups[key],
        items: ids.map(id => {
          const { question, answer } = copy.faq.items[id];
          return { id, question: fill(question), answer: fill(answers[id] ?? answer) };
        }),
      })),
    },
    items: open ? {
      ...items,
      beds: { ...copy.items.beds, detail: expanded.beds },
      ac: { ...copy.items.ac, detail: expanded.ac },
      terrace: { ...copy.items.terrace, title: expanded.terrace },
    } : items,
    rooms: open ? { ...copy.rooms, bedroom: expanded.bedroom, balcony: expanded.balcony } : copy.rooms,
    descriptions: open ? { ...copy.descriptions, all: expanded.overview, plan: expanded.plan } : copy.descriptions,
    tour: open ? { ...copy.tour, soon: "", unavailable: "" } : copy.tour,
  };
}
