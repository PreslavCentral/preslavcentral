"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEventHandler, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import {
  Bath, BedDouble, Box, ChevronLeft, ChevronRight, Grid2X2, LoaderCircle, MapPin, Pause, Play, UsersRound, X,
} from "lucide-react";
import { galleryTiles, imagePath, numberLabel, photos, slides, wrap, type Photo } from "./apartment";
import { Heading, useMessages } from "./i18n/messages";

const ease = [0.22, 1, 0.36, 1] as const;
const slideInterval = 5000;
const heroSizes = "(max-width: 760px) 145vh, 100vw";

function photoSources(photo: Photo) {
  return `${imagePath(photo, "-sm")} 320w, ${imagePath(photo, "-md")} 980w, ${imagePath(photo)} ${photo.width}w`;
}

export function Picture({ photo, sizes, priority = "auto" }: {
  photo: Photo;
  sizes: string;
  priority?: "high" | "low" | "auto";
}) {
  const messages = useMessages();
  return (
    <img
      alt={messages.photos[photo.id].alt}
      src={imagePath(photo)}
      width={photo.width} height={photo.height}
      srcSet={photoSources(photo)}
      sizes={sizes}
      loading={priority === "auto" ? "lazy" : "eager"}
      fetchPriority={priority}
      draggable="false"
    />
  );
}

function useSwipe(move: (delta: number) => void) {
  const start = useRef<[number, number] | null>(null);
  return {
    onTouchStart(event: React.TouchEvent) {
      const { clientX, clientY } = event.touches[0];
      start.current = event.touches.length === 1 ? [clientX, clientY] : null;
    },
    onTouchEnd(event: React.TouchEvent) {
      if (!start.current) return;
      const dx = event.changedTouches[0].clientX - start.current[0];
      const dy = event.changedTouches[0].clientY - start.current[1];
      if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
        move(dx > 0 ? -1 : 1);
      }
      start.current = null;
    },
  };
}

function StepButton({ direction, move }: { direction: 1 | -1; move: (delta: number) => void }) {
  const { gallery } = useMessages();
  const Icon = direction === 1 ? ChevronRight : ChevronLeft;
  return (
    <button type="button" className="circle glass" onClick={() => move(direction)}
      aria-label={direction === 1 ? gallery.next : gallery.previous}>
      <Icon size={23} strokeWidth={1.6} />
    </button>
  );
}

type ShowPhoto = { open: (photo: Photo) => void };

export function Hero({ open, modalOpen }: ShowPhoto & { modalOpen: boolean }) {
  const { hero, gallery, photos: captions } = useMessages();
  const section = useRef<HTMLElement>(null);
  const inView = useInView(section);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const rotating = playing && inView && !hovered && !modalOpen;
  const playbackLabel = playing ? hero.pauseSlideshow : hero.playSlideshow;
  const PlaybackIcon = playing ? Pause : Play;
  const reduced = useReducedMotion();
  const move = (delta: number) => setIndex(i => wrap(i + delta, slides.length));
  const swipe = useSwipe(move);
  const photo = slides[index];

  useEffect(() => {
    if (!rotating) return;
    const next = wrap(index + 1, slides.length);
    let timer: number | undefined;

    function schedule() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      // Warm only the next responsive image, without competing with the cover.
      const image = new Image();
      image.fetchPriority = "low";
      image.sizes = heroSizes;
      image.srcset = photoSources(slides[next]);
      timer = window.setTimeout(() => setIndex(next), slideInterval);
    }

    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [index, rotating]);

  return (
    <section ref={section} id="overview" className="hero" aria-label={hero.overview}
      onFocus={e => { if (e.target.matches(":focus-visible")) setPlaying(false); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }} {...swipe}>
      <div className="hero-images">
        <AnimatePresence initial={false}>
          <motion.div key={photo.id} className="hero-slide"
            style={{ background: `center / cover url("${imagePath(photo, "-sm")}")` }}
            initial={{ opacity: 0, scale: reduced ? 1 : 1.045 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.62 }, scale: { duration: 1.25, ease } }}>
            <Picture photo={photo} sizes={heroSizes} priority="high" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="hero-shade" />
      <div className="hero-copy">
        <p className="eyebrow hero-eyebrow appear"><MapPin size={17} /> {hero.place}</p>
        <h1>
          <span className="appear">Preslav Central</span>{" "}
          <em className="appear">Apartment</em>
        </h1>
        <ul className="facts appear">
          <li><UsersRound />{hero.guests}</li>
          <li><BedDouble />{hero.bedroom}</li>
          <li><Bath />{hero.bathroom}</li>
        </ul>
        <div className="hero-actions appear">
          <a href="#tour" className="pill light"><Box />{hero.explore}</a>
          <button className="pill glass" onClick={() => open(photo)}><Grid2X2 />{hero.gallery}</button>
        </div>
      </div>
      <div className="hero-controls"
        onPointerEnter={e => { if (e.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}>
        <div className="stepper">
          <StepButton direction={-1} move={move} />
          <button type="button" className="circle glass" aria-label={playbackLabel} title={playbackLabel}
            onClick={() => { setPlaying(!playing); setHovered(false); }}>
            <PlaybackIcon size={17} fill="currentColor" aria-hidden="true" />
          </button>
          <StepButton direction={1} move={move} />
          <div className="count" aria-hidden="true">
            {numberLabel(index + 1)}
            <span className="progress"><motion.i animate={{ scaleX: (index + 1) / slides.length }} transition={{ ease, duration: .55 }} /></span>
            <span>{numberLabel(slides.length)}</span>
          </div>
          <span className="sr-only" aria-live={rotating ? "off" : "polite"}>{captions[photo.id].title}, {gallery.photo} {index + 1} {gallery.of} {slides.length}</span>
        </div>
        <div className="hero-thumbs" aria-label={gallery.featured}>
          {slides.map((item, i) => (
            <button key={item.id} aria-pressed={index === i} aria-label={`${gallery.show} · ${captions[item.id].title}`}
              onClick={() => setIndex(i)}>
              <img src={imagePath(item, "-sm")} width={320} height={item.width > item.height ? 213 : 480} alt="" draggable="false" />
              {index === i && <motion.span layoutId="selected-photo" transition={{ duration: .36, ease }} />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Gallery({ open }: ShowPhoto) {
  const { gallery, rooms } = useMessages();
  const grid = useRef<HTMLDivElement>(null);
  const visible = useInView(grid, { once: true });
  return (
    <section id="gallery" className="section wrap" aria-label={gallery.heading}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{gallery.heading}</p>
          <Heading text={gallery.title} />
        </div>
        <button className="pill outline" onClick={() => open(photos[0])}>
          <Grid2X2 />{gallery.all.replace("{count}", String(photos.length))}
        </button>
      </div>
      <div className="gallery-grid" ref={grid} data-visible={visible}>
        {galleryTiles.map((photo, index) => {
          return (
            <button key={photo.id} className="tile" onClick={() => open(photo)}
              aria-label={`${gallery.view} · ${rooms[photo.room]}`}>
              <Picture photo={photo} sizes={index === 0 ? "(max-width: 760px) 94vw, 46vw" : "(max-width: 760px) 46vw, 23vw"} />
              <span>{rooms[photo.room]}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function Modal({ open = true, close, children, label, className, onKeyDown }: {
  open?: boolean;
  close: () => void;
  children: ReactNode;
  label: string;
  className: string;
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>;
}) {
  const { gallery } = useMessages();
  const ref = useRef<HTMLDialogElement>(null);
  // Close before React detaches the dialog so the browser can restore focus.
  useLayoutEffect(() => {
    if (!open) return;
    const dialog = ref.current!;
    const opener = document.activeElement;
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
      if (opener instanceof HTMLElement && opener.isConnected && document.activeElement !== opener) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [open]);
  return (
    <dialog ref={ref} className={className} aria-label={label} onKeyDown={onKeyDown}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={e => { if (e.target === ref.current) close(); }}>
      <button type="button" className="circle close" onClick={close} aria-label={gallery.close}><X /></button>
      {children}
    </dialog>
  );
}

function LightboxFrame({ photo, active, alt }: { photo: Photo; active: boolean; alt: string }) {
  const [pending, setPending] = useState(true);

  return (
    <motion.div className="photo-frame" hidden={!active} aria-busy={pending}
      initial={{ opacity: .55 }} animate={{ opacity: active ? 1 : .55 }}>
      {/* Keep the full file available for pinch zoom, even on small screens. */}
      <img src={imagePath(photo)} alt={alt} width={photo.width} height={photo.height}
        loading="eager" fetchPriority={active ? "high" : "low"} draggable={false}
        onLoad={() => setPending(false)} onError={() => setPending(false)} />
      {active && pending && <span className="loading" aria-hidden="true"><LoaderCircle /></span>}
    </motion.div>
  );
}

export function Lightbox({ photo, select, close }: {
  photo: Photo | null;
  select: (photo: Photo) => void;
  close: () => void;
}) {
  const { gallery, photos: captions } = useMessages();
  const strip = useRef<HTMLDivElement>(null);
  const index = photo ? photos.indexOf(photo) : -1;
  const move = (delta: number) => select(photos[wrap(index + delta, photos.length)]);
  const swipe = useSwipe(move);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!photo) return;
    const row = strip.current!;
    const current = row.children[index] as HTMLElement;
    if (row.contains(document.activeElement)) current.focus({ preventScroll: true });
    row.scrollTo({ left: current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2,
      behavior: reduced ? "instant" : "smooth" });
  }, [index, photo, reduced]);

  return (
    <Modal label={gallery.heading} className="lightbox" open={!!photo} close={close} onKeyDown={event => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      move(event.key === "ArrowRight" ? 1 : -1);
    }}>
      <div className="lightbox-content">
        {photo && <>
          <div className="lightbox-title" aria-live="polite">
            <span>{numberLabel(index + 1)} / {photos.length}</span>{captions[photo.id].title}
          </div>
          <div className="photo-stage" {...swipe}>
            <StepButton direction={-1} move={move} />
            {/* Keep the adjacent frames ready to reuse when swiping in either direction. */}
            {[-1, 0, 1].map(delta => {
              const item = photos[wrap(index + delta, photos.length)];
              return <LightboxFrame key={item.id} photo={item} active={delta === 0} alt={captions[item.id].alt} />;
            })}
            <StepButton direction={1} move={move} />
          </div>
        </>}
        {/* Export the full catalogue as responsive images. Only thumbnail sizes are needed here. */}
        <div className="thumb-strip" ref={strip}>
          {photos.map((item, i) => (
            <button key={item.id} aria-label={`${gallery.photo} ${i + 1}, ${captions[item.id].title}`}
              aria-pressed={index === i} tabIndex={index === i ? 0 : -1} onClick={() => select(item)}>
              <Picture photo={item} sizes="80px" />
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
