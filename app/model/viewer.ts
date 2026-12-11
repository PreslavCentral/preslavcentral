import * as THREE from "three";
import type { View } from "../tour";
import { buildApartment } from "./apartment";

export type TourController = {
  goTo: (view: View) => void;
  spin: (enabled: boolean) => void;
  zoom: (factor: number) => void;
  dispose: () => void;
};

// Orthographic framing keeps the rooms at a consistent scale while orbiting.
type Shot = { x: number; z: number; yaw: number; pitch: number; span: number };
const shots: Record<View, Shot> = {
  all:      { x: .18, z: -.26, yaw: .48, pitch: .99, span: 12.85 },
  living:   { x: -1.84, z: -1.65, yaw: -.46, pitch: .91, span: 6.55 },
  bedroom:  { x: 1.98, z: -1.48, yaw: .65, pitch: .97, span: 6.45 },
  kitchen:  { x: -1.95, z: 2.03, yaw: 2.64, pitch: 1, span: 5.85 },
  bathroom: { x: 3.36, z: 2.04, yaw: -.45, pitch: 1.16, span: 4.34 },
  balcony:  { x: 1.71, z: -4, yaw: 3.7, pitch: .82, span: 4.9 },
  entrance: { x: 1.18, z: 2.12, yaw: -.22, pitch: 1.14, span: 4.65 },
};

const limit = THREE.MathUtils.clamp;
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export function createViewer(host: HTMLDivElement, onStop: () => void, onLoss: () => void): TourController {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "3D apartment model. Drag or use arrow keys to rotate. Use plus and minus to zoom.");
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-6, 6, 6, -6, .1, 75);
  const sun = new THREE.DirectionalLight(0xfff2df, 1.85);
  sun.position.set(-4, 12, -6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: .1, far: 34 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = .014;
  sun.shadow.bias = -.0002;
  const fill = new THREE.DirectionalLight(0xfff5ea, .72);
  fill.position.set(6, 5, 4);
  scene.add(new THREE.HemisphereLight(0xfffdf7, 0xf7ecdf, 1.69), sun, fill);
  const model = buildApartment();
  scene.add(model);
  host.appendChild(canvas);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const target = { ...shots.all };
  const current = { ...target };
  if (!reduced.matches) {
    current.yaw += .62;
    current.span += 2;
  }
  let visible = false;
  let spinning = false;
  let aspect = 1;
  let frame = 0;
  let last = 0;
  let drag: { id: number; x: number; y: number } | undefined;
  const fields = Object.keys(target) as (keyof Shot)[];

  function request() {
    if (visible && !frame) frame = requestAnimationFrame(render);
  }

  function render(time: number) {
    frame = 0;
    if (!visible) return;
    const dt = limit((time - last) / 1000, .001, .05);
    last = time;
    if (spinning) target.yaw += dt * .29;
    const mix = reduced.matches ? 1 : 1 - Math.exp(-dt * (drag ? 25 : 5.5));
    for (const field of fields) {
      const diff = target[field] - current[field];
      if (Math.abs(diff) < .0004) current[field] = target[field];
      else current[field] += diff * mix;
    }
    const { x, z, pitch, yaw, span } = current;
    const half = span * Math.max(.45, .5 / aspect);
    const offset = half * .055;
    Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half - offset, bottom: -half - offset });
    camera.updateProjectionMatrix();
    const r = 22 * Math.cos(pitch);
    camera.position.set(x + Math.sin(yaw) * r, .54 + Math.sin(pitch) * 22, z + Math.cos(yaw) * r);
    camera.lookAt(x, .54, z);
    renderer.render(scene, camera);
    if (spinning || fields.some(key => current[key] !== target[key])) request();
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (w && h) {
      aspect = w / h;
      renderer.setSize(w, h, false);
      request();
    }
  });
  resize.observe(host);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  });
  observer.observe(host);

  function stop() {
    if (spinning) onStop();
    spinning = false;
  }
  function goTo(view: View) {
    stop();
    const shot = shots[view];
    Object.assign(target, shot, { yaw: current.yaw + angle(shot.yaw - current.yaw) });
    request();
  }
  function zoom(factor: number) {
    target.span = limit(target.span / factor, 2.7, 17);
    request();
  }
  function orbit(dx: number, dy: number) {
    stop();
    target.yaw += dx;
    target.pitch = limit(target.pitch + dy, .36, 1.51);
    request();
  }

  const listeners = new AbortController();
  const opts = { signal: listeners.signal };
  canvas.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    stop();
  }, opts);
  canvas.addEventListener("pointermove", e => {
    if (e.pointerId !== drag?.id) return;
    orbit((drag.x - e.clientX) * .007, (e.clientY - drag.y) * .006);
    drag.x = e.clientX;
    drag.y = e.clientY;
  }, opts);
  canvas.addEventListener("lostpointercapture", () => { drag = undefined; }, opts);
  canvas.addEventListener("keydown", e => {
    switch (e.key) {
      case "ArrowLeft": orbit(-.17, 0); break;
      case "ArrowRight": orbit(.17, 0); break;
      case "ArrowUp": orbit(0, .1); break;
      case "ArrowDown": orbit(0, -.1); break;
      case "=": case "+": zoom(1.16); break;
      case "-": zoom(.86); break;
      case "Home": goTo("all"); break;
      default: return;
    }
    e.preventDefault();
  }, opts);
  canvas.addEventListener("webglcontextlost", () => {
    visible = false;
    observer.disconnect();
    onLoss();
  }, opts);

  return {
    goTo, zoom,
    spin(enabled) { spinning = enabled; request(); },
    dispose() {
      listeners.abort();
      resize.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      model.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          obj.material.map?.dispose();
          obj.material.dispose();
          if (obj instanceof THREE.InstancedMesh) obj.dispose();
        }
      });
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
