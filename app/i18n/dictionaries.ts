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

const dictionaries = {
  en, bg, de, ru, ro, uk, pl, tr,
} satisfies Record<Language, typeof en>;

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
    return template.replaceAll("{guests}", String(maxGuests)).replaceAll("{area}", String(floorAreaM2));
  }
  const meta = open ? expanded : copy.meta;
  const items = {
    ...copy.items,
    wifi: {
      ...copy.items.wifi,
      detail: copy.items.wifi.detail.replace("{wifiMbps}", String(property.wifiMbps)),
    },
  };
  return {
    ...copy,
    copyright: copy.copyright
      .replace("{year}", String(new Date().getUTCFullYear()))
      .replace("{name}", property.name),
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
    amenities: { ...copy.amenities, description: fill(copy.amenities.description) },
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
