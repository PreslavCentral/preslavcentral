"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe2 } from "lucide-react";
import { languageName, languagePath, languages, type Language } from "./i18n/languages";
import { useMessages } from "./i18n/messages";

export default function LanguageMenu({ language, section, closeNav }: {
  language: Language;
  section: string;
  closeNav: () => void;
}) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const { nav } = useMessages();

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: Event) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);

  return (
    <div className="language" ref={container} onKeyDown={event => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const links = Array.from(event.currentTarget.querySelectorAll("a"));
      const index = links.indexOf(document.activeElement as HTMLAnchorElement);
      const next = index < 0 ? (direction > 0 ? 0 : links.length - 1) : (index + direction + links.length) % links.length;
      closeNav();
      setOpen(true);
      requestAnimationFrame(() => links[next]?.focus());
    }}>
      <button className="language-toggle" type="button" ref={toggle}
        aria-label={`${nav.language} · ${languageName[language]}`} aria-expanded={open}
        aria-controls="language-list" onClick={() => { closeNav(); setOpen(!open); }}>
        <Globe2 size={18} />{language.toUpperCase()}<ChevronDown size={15} />
      </button>
      <div className="language-list" id="language-list" hidden={!open}>
        {languages.map(code => (
          <a key={code} hrefLang={code} lang={code} aria-current={code === language ? "page" : undefined}
            href={languagePath(code) + (section === "overview" ? "" : "#" + section)} onClick={() => setOpen(false)}>
            {languageName[code]}{code === language && <Check size={17} />}
          </a>
        ))}
      </div>
    </div>
  );
}
