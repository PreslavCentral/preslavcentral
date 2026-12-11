"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Camera, Hand, Minus, Pause, Play, Plus, RotateCcw, LoaderCircle } from "lucide-react";
import { getPhoto, photos, type Photo, type Room } from "./apartment";
import type { TourController } from "./model/viewer";

export type View = "all" | Room;

const views: { id: View; name: string; description: string }[] = [
  { id: "all", name: "Full apartment", description: "See how the rooms fit together, from the kitchen and living area to the separate bedroom and its balcony." },
  { id: "living", name: "Living room", description: "A sofa that opens into a second bed, a yellow reading chair and a guitar by the kitchen doorway." },
  { id: "bedroom", name: "Bedroom", description: "A double bed, a mirrored wardrobe and a quiet reading nook beside the balcony." },
  { id: "kitchen", name: "Kitchen", description: "Four teal chairs around the dining table, with the oven, dishwasher and coffee machine close at hand." },
  { id: "bathroom", name: "Bathroom", description: "Light marble-effect tiles, a walk-in shower and a backlit mirror above the vanity." },
  { id: "balcony", name: "Balcony", description: "Step out from the bedroom for a view of leafy trees and the rooftops along Preslav Street." },
  { id: "entrance", name: "Entrance", description: "A bench, coat hooks and space to leave your things before heading into the apartment." },
];

export default function Tour({ open }: { open: (photo: Photo) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const controller = useRef<TourController | null>(null);
  const [view, setView] = useState<View>("all");
  const [spinning, setSpinning] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const selected = views.find(item => item.id === view)!;

  useEffect(() => {
    let disposed = false;
    const host = stage.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./model/viewer").then(({ createViewer }) => {
        if (disposed) return;
        controller.current = createViewer(host, () => setSpinning(false), () => setStatus("fallback"));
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
  }, []);

  function focus(id: View) {
    setView(id);
    controller.current?.goTo(id);
    setSpinning(false);
  }

  const photo = view === "balcony" ? getPhoto(5573) : photos.find(item => item.room === view) ?? photos[0];
  return (
    <section className="tour" id="tour">
      <div className="wrap tour-layout">
        <div className="tour-copy">
          <p className="eyebrow"><Box size={18} /> Interactive tour</p>
          <h2>Explore <em>in 3D</em></h2>
          <div className="room-choices" aria-label="Choose a viewpoint">
            {views.map(({ id, name }) => (
              <button key={id} aria-pressed={id === view} onClick={() => focus(id)}
                disabled={status === "loading"}>{name}</button>
            ))}
          </div>
          <p className="prose" aria-live="polite">{selected.description}</p>
          <button className="tour-photo" onClick={() => open(photo)}><Camera size={19} />
            {view === "all" ? "See apartment photos" : "See room photos"}
          </button>
        </div>
        <div className="tour-display">
          <div className="model" ref={stage}>
            {status === "loading" && <div className="loading" role="status"><LoaderCircle />Loading the apartment…</div>}
            {status === "fallback" && <div className="model-fallback">
              <img src={`/photos/${photo.id}-md.webp`} alt={photo.alt} />
              <p>Showing room photos because 3D is unavailable in this browser.</p>
            </div>}
          </div>
          {status === "ready" && (
            <div className="model-tools">
              <span><Hand size={17} />Drag to rotate</span>
              <div>
                <button aria-label={spinning ? "Pause rotation" : "Rotate automatically"} title={spinning ? "Pause" : "Rotate"}
                  onClick={() => { controller.current?.spin(!spinning); setSpinning(!spinning); }}>
                  {spinning ? <Pause /> : <Play />}
                </button>
                <button aria-label="Zoom out" title="Zoom out" onClick={() => controller.current?.zoom(.84)}><Minus /></button>
                <button aria-label="Zoom in" title="Zoom in" onClick={() => controller.current?.zoom(1.19)}><Plus /></button>
                <button aria-label="Reset view" title="Reset view" onClick={() => focus("all")}><RotateCcw /></button>
              </div>
            </div>
          )}
          <p className="model-note">Illustrative model based on photographs. Layout and dimensions are approximate.</p>
        </div>
      </div>
    </section>
  );
}
