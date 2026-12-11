"use client";

import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import {
  CalendarDays, Check, ChevronUp, Coffee, CookingPot, DoorOpen, ExternalLink,
  MapPin, Menu, ShowerHead, Snowflake, Sofa, Tv, WashingMachine, Wifi, X,
} from "lucide-react";
import { directions, getPhoto, providers, type Photo } from "./apartment";
import { Gallery, Hero, Lightbox, Modal, Picture } from "./media";
import Tour from "./tour";

const links = [
  ["overview", "Overview"],
  ["gallery", "Gallery"],
  ["tour", "3D Tour"],
  ["amenities", "Amenities"],
  ["location", "Location"],
];

const amenities = [
  [Wifi, "Wi-Fi", "Wireless internet"],
  [Snowflake, "Air conditioning", "Living room and bedroom"],
  [Sofa, "Two beds", "Double bed and sofa bed"],
  [CookingPot, "Equipped kitchen", "Oven, fridge and dishwasher"],
  [Coffee, "Coffee and tea", "Pod machine and kettle"],
  [ShowerHead, "Walk-in shower", "Towels and toiletries"],
  [WashingMachine, "Laundry", "Washing machine and iron"],
  [Tv, "Smart TV", "Netflix available"],
  [DoorOpen, "Private balcony", "Views over the Old Town"],
] as const;

function Brand() {
  return (
    <a href="#overview" className="brand" aria-label="Preslav Central Apartment home">
      <svg aria-hidden="true" viewBox="0 0 46 54" fill="none" stroke="currentColor" strokeWidth="1.6"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 46V23a20 20 0 0 1 40 0v23M7.5 40V23a15.5 15.5 0 0 1 31 0v17" />
        <path d="M13 36a10 10 0 0 1 20 0M23 12v9m-9-6 4 7m14-7-4 7M10 23l4 3m22-3-4 3" />
        <path d="M3 39q7.5-5 20 0t20 0M3 44q7.5-5 20 0t20 0M7 48q6-3 16 0t16 0" />
      </svg>
      <span>Preslav<small>Central Apartment</small></span>
    </a>
  );
}

function Header({ book }: { book: () => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("overview");
  const [solid, setSolid] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id)!);
    function update() {
      setSolid(window.scrollY > 55);
      const current = sections.filter(section => section.getBoundingClientRect().top < window.innerHeight * .38);
      setActive(current.at(-1)?.id || "overview");
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && open) {
        setOpen(false);
        menu.current?.focus();
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header className={`site-header ${solid || open ? "solid" : ""}`}>
      <div className="nav-inner" onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}>
        <Brand />
        <nav id="nav" className={open ? "open" : ""} aria-label="Main">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
              {label}
              {active === id && <motion.span layoutId="active-section" transition={{ duration: .35 }} />}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <button className="pill light book" onClick={() => { setOpen(false); book(); }}>
            <CalendarDays />Book your stay
          </button>
          <button className="menu" ref={menu} aria-controls="nav" aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && <button className="scrim" tabIndex={-1} aria-label="Dismiss menu" onClick={() => setOpen(false)} />}
    </header>
  );
}

function BookingLinks() {
  return (
    <div className="providers">
      {providers.map((provider) => (
        <a key={provider.name} href={provider.url} target="_blank" rel="noopener noreferrer">
          <span>{provider.name}</span>
          <span className="sr-only"> opens in a new tab</span>
          <ExternalLink size={19} />
        </a>
      ))}
    </div>
  );
}

function BookingContent() {
  return (
    <>
      <p className="eyebrow">Preslav Central Apartment</p>
      <h2>Book your <em>stay</em></h2>
      <p className="prose">Choose a booking site to see available dates, prices and cancellation terms.</p>
      <BookingLinks />
    </>
  );
}

function Amenities() {
  return (
    <section id="amenities" className="section wrap amenities">
      <div>
        <p className="eyebrow">Amenities</p>
        <h2>At home <em>in Varna</em></h2>
        <p className="prose">The 60 m² apartment sleeps four. Take your morning coffee out onto the balcony or settle into the yellow armchair with a book.</p>
      </div>
      <ul className="amenity-grid">
        {amenities.map(([Icon, title, detail]) => (
          <li key={title}>
            <Icon aria-hidden="true" />
            <div><h3>{title}</h3><p>{detail}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Location() {
  return (
    <section id="location" className="wrap location">
      <div className="location-view">
        <Picture photo={getPhoto(5571)} sizes="(max-width: 800px) 95vw, 48vw" />
        <span>View from the balcony</span>
      </div>
      <div className="location-copy">
        <p className="eyebrow"><MapPin size={17} />37 Preslav Street, Varna</p>
        <h2>Walk the <em>Old Town</em></h2>
        <p className="prose">Start among the bakeries and cafés on Preslav Street. Walk to the Roman Baths, then follow the streets down to the Sea Garden and the Black Sea shore.</p>
        <a className="pill outline" href={directions} target="_blank" rel="noopener noreferrer">
          Open in Google Maps <ExternalLink />
        </a>
        <div className="notes">
          <h3>Before you arrive</h3>
          <p><Check />Second floor, stairs only</p>
          <p><Check />Paid Blue Zone street parking, no private space</p>
          <p><Check />No smoking, pets or parties</p>
        </div>
      </div>
    </section>
  );
}

export default function Experience() {
  const [modal, setModal] = useState<Photo | "book" | null>(null);
  const close = () => setModal(null);
  return (
    <MotionConfig reducedMotion="user">
      <Header book={() => setModal("book")} />
      <main>
        <Hero open={setModal} />
        <Gallery open={setModal} />
        <Tour open={setModal} />
        <Amenities />
        <Location />
        <section className="booking-section">
          <div className="wrap"><BookingContent /></div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <span>37 Preslav Street · Varna, Bulgaria</span>
          <a className="back" href="#overview">Back to top <ChevronUp size={18} /></a>
        </div>
      </footer>
      {modal === "book" ? (
        <Modal className="booking-modal" label="Choose a booking site" close={close}>
          <div><BookingContent /></div>
        </Modal>
      ) : modal && <Lightbox start={modal} close={close} />}
    </MotionConfig>
  );
}
