"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import {
  Anchor, ArrowUpRight, CalendarDays, ChevronUp, Coffee, CookingPot, DoorOpen, ExternalLink,
  House, KeyRound, MapPin, Menu, ShowerHead, Snowflake, Sofa, Theater, TrainFront, Trees, Tv,
  WashingMachine, Waves, Wifi, X, createLucideIcon,
} from "lucide-react";
import { directions, providers, walkingDirections, type Photo } from "./apartment";
import { cafe, coffeeRanking, mapBounds, walks } from "./nearby.json";
import { property } from "./property";
import { Gallery, Hero, Lightbox, Modal } from "./media";
import Tour from "./tour";
import LanguageMenu from "./language-menu";
import type { Language } from "./i18n/languages";
import { Heading, MessagesProvider, useMessages, type Messages } from "./i18n/messages";

const sections = ["overview", "gallery", "tour", "amenities", "location", "faq"] as const;
const amenities = [
  [Wifi, "wifi"], [Snowflake, "ac"], [Sofa, "beds"], [CookingPot, "cooking"],
  [Coffee, "coffee"], [ShowerHead, "shower"], [WashingMachine, "laundry"],
  [Tv, "tv"], [DoorOpen, "terrace"],
] as const;

function Brand() {
  const { nav } = useMessages();
  return (
    <a href="#overview" className="brand" aria-label={`Preslav Central Apartment · ${nav.home}`}>
      <svg aria-hidden="true" viewBox="0 0 736 1120">
        <use href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/logo.svg#preslav`} />
      </svg>
      <span>Preslav<small>Central Apartment</small></span>
    </a>
  );
}

function Header({ book, language }: { book: () => void; language: Language }) {
  const { nav, links } = useMessages();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("overview");
  const [solid, setSolid] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    navigation.current?.querySelector("a")?.focus({ preventScroll: true });
    function closeOnDesktop() {
      if (!menu.current?.offsetWidth) setOpen(false);
    }
    window.addEventListener("resize", closeOnDesktop);
    return () => window.removeEventListener("resize", closeOnDesktop);
  }, [open]);

  useEffect(() => {
    const elements = sections.map(id => document.getElementById(id)!);
    const booking = document.getElementById("booking")!;
    function update() {
      setSolid(window.scrollY > 55);
      const marker = window.innerHeight * .38;
      const { top, bottom } = booking.getBoundingClientRect();
      // On tall screens the entire booking section can fit below the marker.
      if (top <= marker || bottom <= window.innerHeight) {
        setActive("booking");
        return;
      }
      const current = elements.findLast(section => section.getBoundingClientRect().top <= marker);
      setActive(current?.id ?? "overview");
    }
    update();
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <header className={`site-header ${solid || open ? "solid" : ""}`} onKeyDown={event => {
      if (!open) return;
      if (event.key === "Escape") {
        setOpen(false);
        menu.current?.focus();
      }
      // Keep Tab inside the visible header while the scrim covers the page.
      if (event.key !== "Tab") return;
      const first = event.currentTarget.querySelector("a");
      if (event.target === (event.shiftKey ? first : menu.current)) {
        event.preventDefault();
        (event.shiftKey ? menu.current : first)?.focus();
      }
    }}>
      <div className="nav-inner" onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}>
        <Brand />
        <nav id="nav" ref={navigation} className={open ? "open" : ""} aria-label={nav.main}>
          {sections.map(id => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
              {links[id]}
              {active === id && <motion.span layoutId="active-section" transition={{ duration: .35 }} />}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <LanguageMenu language={language} section={active} closeNav={() => setOpen(false)} />
          <button className="pill light book" onClick={() => { setOpen(false); book(); }}>
            <CalendarDays /><span>{nav.book}</span>
          </button>
          <button className="menu" ref={menu} aria-controls="nav" aria-expanded={open}
            aria-label={open ? nav.close : nav.open} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && <button className="scrim" tabIndex={-1} aria-label={nav.close} onClick={() => setOpen(false)} />}
    </header>
  );
}

function BookingLinks() {
  const { nav } = useMessages();
  return (
    <div className="providers">
      {providers.map((provider) => (
        <a key={provider.name} href={provider.url} target="_blank" rel="noopener noreferrer">
          <span className="sr-only">{nav.book} · </span><span>{provider.name}</span>
          <span className="sr-only"> {nav.newTab}</span>
          <ExternalLink size={19} />
        </a>
      ))}
    </div>
  );
}

function BookingContent() {
  const { booking } = useMessages();
  return (
    <>
      <p className="eyebrow">Preslav Central Apartment</p>
      <Heading text={booking.title} />
      <p className="prose">{booking.description}</p>
      <BookingLinks />
    </>
  );
}

function Amenities() {
  const { links, amenities: intro, items } = useMessages();
  return (
    <section id="amenities" className="section wrap amenities" aria-label={links.amenities}>
      <div>
        <p className="eyebrow">{links.amenities}</p>
        <Heading text={intro.title} />
        <p className="prose">{intro.description}</p>
      </div>
      <ul className="amenity-grid">
        {amenities.map(([Icon, key]) => (
          <li key={key}>
            <Icon aria-hidden="true" />
            <div><h3>{items[key].title}</h3><p>{items[key].detail}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LinkedText({ text, links }: {
  text: string;
  links: Record<string, { href: string; label: string; language?: string }>;
}) {
  const { nav } = useMessages();
  // Captured placeholder names alternate with the surrounding translated text.
  return text.split(/\{(\w+)\}/).map((part, index) => {
    if (index % 2 === 0) return part;
    const link = links[part];
    if (!link) return `{${part}}`;
    return (
      <a key={index} data-link={part} href={link.href} hrefLang={link.language}
        target="_blank" rel="noopener noreferrer" aria-label={`${link.label} · ${nav.newTab}`}>
        {link.label}
      </a>
    );
  });
}

// Simplified outlines of the illustrated landmarks for the 20px walking list.
const RomanBaths = createLucideIcon("RomanBaths", [
  ["path", { key: "ruins", d: "M2 21V10l3-2 1-4 4-1 2 4 1 5 5-1 2-2h2v12H2Z" }],
  ["path", { key: "arches", d: "M5 21v-6a2.5 2.5 0 0 1 5 0v6m5 0v-4a2 2 0 0 1 4 0v4" }],
]);

const VarnaCathedral = createLucideIcon("VarnaCathedral", [
  ["path", { key: "tower", d: "M2 21V10h7v11M3 10V7a2.5 2.5 0 0 1 5 0v3M5.5 13v4M4 14.5h3" }],
  ["path", { key: "dome", d: "M12 12v-1c0-2.5 3.5-4 3.5-4S19 8.5 19 11v1M15.5 7V2M14 3.5h3" }],
  ["path", { key: "nave", d: "M9 12h13v9H2m11 0v-4a2.5 2.5 0 0 1 5 0v4" }],
]);

const VarnaGold = createLucideIcon("VarnaGold", [
  ["path", { key: "body", d: "M2 16V8a2 2 0 0 1 2-2h14l4 5-4-1-1 10h2v1h-4v-5a4.5 4.5 0 0 0-9 0v4h2v1H4Q6 13 5 6" }],
  ["path", { key: "horn", d: "M18 6V4a2.5 2.5 0 0 0-5 0" }],
]);

const walkIcons = {
  baths: RomanBaths, opera: Theater, station: TrainFront, garden: Trees,
  beach: Waves, port: Anchor, cathedral: VarnaCathedral, museum: VarnaGold,
};
type WalkId = keyof typeof walks;
const walkIds = Object.keys(walks) as WalkId[];

// Both copies of a walk share a destination and highlight each other.
function useWalkLinks() {
  const [hovered, setHovered] = useState<WalkId | null>(null);
  const [focused, setFocused] = useState<WalkId | null>(null);
  return walkIds.map(id => ({
    id,
    link: {
      href: walkingDirections(walks[id].destination),
      target: "_blank",
      rel: "noopener noreferrer",
      "data-highlight": (hovered ?? focused) === id,
      onMouseEnter: () => setHovered(id),
      onMouseLeave: () => setHovered(null),
      onFocus: () => setFocused(id),
      onBlur: () => setFocused(null),
    },
  }));
}

// Use the same north-up projection as scripts/render-map.mjs.
function mapPosition([latitude, longitude]: number[]) {
  const { west, east, north, south } = mapBounds;
  return {
    left: `${100 * (longitude - west) / (east - west)}%`,
    top: `${100 * (north - latitude) / (north - south)}%`,
  };
}

function NeighbourhoodMap({ routes }: { routes: ReturnType<typeof useWalkLinks> }) {
  const { location, nav } = useMessages();
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const { latitude, longitude } = property.geo;
  return (
    <figure className="location-view">
      <img src={`${base}/varna-old-town.webp`} width={1800} height={1860} alt={location.mapAlt} loading="lazy" />
      <div className="map-art">
        <span className="map-sea" aria-hidden="true">{location.sea}</span>
        {routes.map(({ id, link }) => {
          const walk = walks[id];
          const coords = "pin" in walk ? walk.pin : walk.destination.split(",").map(Number);
          return (
            <a key={id} {...link} className="map-landmark" data-place={id} style={mapPosition(coords)}
              aria-label={`${location.places[id]} · ${location.maps} · ${nav.newTab}`}>
              <svg viewBox="0 0 100 80" aria-hidden="true">
                <use href={`${base}/varna-landmarks.svg#${id}`} />
              </svg>
              <span>{location.places[id]}</span>
            </a>
          );
        })}
        <a className="map-home" style={mapPosition([latitude, longitude])}
          href={directions} target="_blank" rel="noopener noreferrer"
          aria-label={`${property.name} · ${location.maps} · ${nav.newTab}`}>
          <svg viewBox="0 0 56 70" aria-hidden="true">
            <path d="M28 68C24 63 2 46 2 28a26 26 0 0 1 52 0c0 18-22 35-26 40Z"
              fill="currentColor" stroke="#fffbef" strokeWidth="3" />
            <use href={`${base}/logo.svg#preslav`} color="#fff6df" transform="translate(17 10) scale(.03)" />
          </svg>
          <span>Preslav<small>Central Apartment</small></span>
        </a>
      </div>
      <a className="map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
        © OpenStreetMap<span className="sr-only"> · {nav.newTab}</span>
      </a>
    </figure>
  );
}

function Location() {
  const { location, links, nav } = useMessages();
  const routes = useWalkLinks();
  return (
    <section id="location" className="wrap location" aria-label={links.location}>
      <NeighbourhoodMap routes={routes} />
      <div className="location-copy">
        <p className="eyebrow"><MapPin size={17} />{location.address}</p>
        <Heading text={location.title} />
        <p className="prose">
          <LinkedText text={location.description} links={{ cafe, ranking: { ...coffeeRanking, label: location.ranking } }} />
        </p>
        <a className="pill outline" href={directions} target="_blank" rel="noopener noreferrer">
          {location.maps}<span className="sr-only"> · {location.address} · {nav.newTab}</span> <ExternalLink />
        </a>
        <div className="walks">
          <h3>{location.nearby}</h3>
          <ul>
            {routes.map(({ id, link }) => {
              const Icon = walkIcons[id];
              const time = location.time.replace("{minutes}", String(walks[id].minutes));
              return (
                <li key={id}>
                  <a {...link}>
                    <Icon size={20} aria-hidden="true" />
                    <span>{location.places[id]}</span>
                    <span className="walk-time">{time}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                    <span className="sr-only"> · {location.maps} · {nav.newTab}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <p className="walks-note">{location.walksNote}</p>
        </div>
      </div>
    </section>
  );
}

const faqIcons = { apartment: House, amenities: Coffee, rules: KeyRound };

function Faq() {
  const { faq, links } = useMessages();

  return (
    <section id="faq" className="faq section" aria-label={links.faq}>
      <div className="wrap">
        <p className="eyebrow">{faq.eyebrow}</p>
        <Heading text={faq.title} />
        {faq.groups.map(({ key, title, items }) => {
          const Icon = faqIcons[key];
          return (
            <div className="faq-group" key={key}>
              <h3><Icon aria-hidden="true" />{title}</h3>
              <div>
                {items.map(({ id, question, answer }) => (
                  <details key={id} name="faq">
                    <summary>{question}<span aria-hidden="true" /></summary>
                    <p className="prose"><LinkedText text={answer} links={{ blueZone: faq.blueZone }} /></p>
                  </details>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Experience({ language, messages }: { language: Language; messages: Messages }) {
  return (
    <MessagesProvider value={messages}>
      <Apartment language={language} />
    </MessagesProvider>
  );
}

function Apartment({ language }: { language: Language }) {
  const { introduction, booking, location, nav, copyright } = useMessages();
  const [modal, setModal] = useState<Photo | "book" | null>(null);
  const close = () => setModal(null);
  return (
    <MotionConfig reducedMotion="user">
      <Header language={language} book={() => setModal("book")} />
      <main>
        <Hero open={setModal} modalOpen={modal !== null} />
        <p className="wrap introduction">
          <LinkedText text={introduction.description} links={{ street: introduction.street }} />
        </p>
        <Gallery open={setModal} />
        <Tour open={setModal} />
        <Amenities />
        <Location />
        <Faq />
        <section id="booking" className="booking-section" aria-label={booking.choose}>
          <div className="wrap"><BookingContent /></div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <div className="footer-details">
            <p>{location.footer}</p>
            <small>{copyright}</small>
          </div>
          <a className="back" href="#overview">{nav.back} <ChevronUp size={18} /></a>
        </div>
      </footer>
      {modal === "book" && (
        <Modal className="booking-modal" label={booking.choose} close={close}>
          <div><BookingContent /></div>
        </Modal>
      )}
      <Lightbox photo={modal === "book" ? null : modal} select={setModal} close={close} />
    </MotionConfig>
  );
}
