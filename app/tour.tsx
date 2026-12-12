"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Camera, Hand, LockKeyhole, Minus, Pause, Play, Plus, RotateCcw, LoaderCircle, PanelsTopLeft } from "lucide-react";
import { getPhoto, imagePath, photos, type Photo, type Room } from "./apartment";
import type { TourController } from "./model/viewer";
import { Heading, useMessages } from "./i18n/messages";
import { property } from "./property";

export type View = "all" | "plan" | Room;

const showFloorPlan = false;
const views: View[] = ["all", "plan", "living", "bedroom", "kitchen", "bathroom", "balcony", "entrance"];

export default function Tour({ open }: { open: (photo: Photo) => void }) {
  const { tour, rooms, controls, descriptions, photos: captions } = useMessages();
  const stage = useRef<HTMLDivElement>(null);
  const controller = useRef<TourController | null>(null);
  const [view, setView] = useState<View>("all");
  const [spinning, setSpinning] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    let disposed = false;
    const host = stage.current!;
    const observer = new IntersectionObserver(entries => {
      if (!entries[entries.length - 1].isIntersecting) return;
      observer.disconnect();
      import("./model/viewer").then(({ createViewer }) => {
        if (disposed) return;
        controller.current = createViewer(host, controls.canvas, () => setSpinning(false), () => setStatus("fallback"), () => setView("all"));
        setStatus("ready");
      }).catch(() => { if (!disposed) setStatus("fallback"); });
    }, { rootMargin: "500px" });
    observer.observe(host);
    return () => {
      disposed = true;
      observer.disconnect();
      controller.current?.dispose();
      controller.current = null;
    };
  }, [controls.canvas]);

  function focus(id: View, resetZoom = false) {
    setView(id);
    controller.current?.goTo(id, resetZoom);
    setSpinning(false);
  }

  const overview = view === "all" || view === "plan";
  const photo = view === "balcony" ? getPhoto(5573) : photos.find(item => item.room === view) ?? photos[0];
  return (
    <section className="tour" id="tour" aria-label={tour.eyebrow}>
      <div className="wrap tour-layout">
        <div className="tour-copy">
          <p className="eyebrow"><Box size={18} /> {tour.eyebrow}</p>
          <Heading text={tour.title} />
          <div className="room-choices" aria-label={tour.viewpoint}>
            {views.filter(id => id !== "plan" || (showFloorPlan && status !== "fallback")).map(id => (
              <button key={id} aria-pressed={id === view} onClick={() => focus(id)}
                disabled={status === "loading"}>
                {id === "plan" && <PanelsTopLeft size={16} aria-hidden="true" />}{rooms[id]}
              </button>
            ))}
          </div>
          <p className="prose" aria-live="polite">{descriptions[view]}</p>
          <button className="tour-photo" onClick={() => open(photo)}><Camera size={19} />
            {overview ? tour.apartmentPhotos : tour.roomPhotos}
          </button>
        </div>
        <div className="tour-display">
          <div className="model" ref={stage} data-view={view}>
            <div className="model-pins" aria-hidden="true" hidden={status !== "ready"}>
              {!property.secondBedroomAvailable && (
                <span data-x="798" data-z="562" className="closed-pin"><LockKeyhole size={14} />{tour.soon}</span>
              )}
              <span data-x="492" data-z="581" className="entrance-pin">{tour.entrance}</span>
            </div>
            {status === "loading" && <div className="loading" role="status"><LoaderCircle />{tour.loading}</div>}
            {status === "fallback" && <div className="model-fallback">
              <img src={imagePath(photo, "-md")} width={980} height={photo.width > photo.height ? 653 : 1470}
                alt={captions[photo.id].alt} />
              <p>{tour.fallback}</p>
            </div>}
          </div>
          {status === "ready" && (
            <div className="model-tools">
              <span><Hand size={17} />{controls.drag}</span>
              <div>
                <button aria-label={spinning ? controls.pause : controls.play} title={spinning ? controls.pause : controls.play}
                  onClick={() => { controller.current?.spin(!spinning); setSpinning(!spinning); }}>
                  {spinning ? <Pause /> : <Play />}
                </button>
                <button aria-label={controls.zoomOut} title={controls.zoomOut} onClick={() => controller.current?.zoom(-1)}><Minus /></button>
                <button aria-label={controls.zoomIn} title={controls.zoomIn} onClick={() => controller.current?.zoom(1)}><Plus /></button>
                <button aria-label={controls.reset} title={controls.reset} onClick={() => focus("all", true)}><RotateCcw /></button>
              </div>
            </div>
          )}
          <p className="model-note">
            {!property.secondBedroomAvailable && status === "ready" && <span className="swatch" aria-hidden="true" />}
            {property.secondBedroomAvailable ? status === "ready" && tour.dimensions : tour.unavailable}
          </p>
        </div>
      </div>
    </section>
  );
}
