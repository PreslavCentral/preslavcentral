import * as THREE from "three";
import type { View } from "../tour";
import { buildApartment } from "./apartment";
import { X, Z } from "./plan";

export type TourController = {
  goTo: (view: View) => void;
  spin: (enabled: boolean) => void;
  zoom: (factor: number) => void;
  dispose: () => void;
};

// Orthographic framing keeps the rooms at a consistent scale while orbiting.
type Shot = { x: number; z: number; yaw: number; pitch: number; span: number; wide: number; zoom: number };
function shot(x: number, z: number, yaw: number, pitch: number, span: number, wide = 0): Shot {
  return { x: X(x), z: Z(z), yaw, pitch, span, wide, zoom: 1 };
}
const shots: Record<View, Shot> = {
  all:      shot(578, 458, -.26, 1.23, 16.95, 1),
  plan:     shot(578, 458, 0, Math.PI / 2, 15.4, 1),
  living:   shot(862, 337, -2.14, .94, 6.88),
  bedroom:  shot(325, 429, 2.26, 1.04, 6.78),
  kitchen:  shot(638, 338, 1.04, 1, 5.83),
  bathroom: shot(420, 283, .38, 1.04, 5.1),
  balcony:  shot(194, 445, -1.17, .88, 5.25),
  entrance: shot(537, 438, .27, 1.24, 6.12),
};

const limit = THREE.MathUtils.clamp;
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export function createViewer(host: HTMLDivElement, onStop: () => void, onLoss: () => void, onReset: () => void): TourController {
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
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: .1, far: 34 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = .014;
  sun.shadow.bias = -.0002;
  const fill = new THREE.DirectionalLight(0xfff5ea, .72);
  fill.position.set(6, 5, 4);
  scene.add(new THREE.HemisphereLight(0xfffdf7, 0xf7ecdf, 1.69), sun, fill);
  const model = buildApartment();
  scene.add(model);
  host.appendChild(canvas);
  const pins = Array.from(host.querySelectorAll<HTMLElement>("[data-x][data-z]"), element => ({
    element,
    position: new THREE.Vector3(X(Number(element.dataset.x)), .15, Z(Number(element.dataset.z))),
  }));
  const projected = new THREE.Vector3();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const target = { ...shots.all };
  const current = { ...target };
  if (!reduced.matches) {
    current.yaw += .62;
    current.zoom = .89;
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
    const { x, z, pitch, yaw, span, wide } = current;
    // Fit the rotated outline, including the cutaway walls, without
    // changing the scale of the close-up room views.
    const s = Math.abs(Math.sin(yaw)), c = Math.abs(Math.cos(yaw));
    const outline = (14.3*s + 8*c) * Math.sin(pitch) + 2.1 * Math.cos(pitch);
    const height = THREE.MathUtils.lerp(.9 * span, outline + 1.3, wide);
    const width = THREE.MathUtils.lerp(span, Math.max(span, 14.3*c + 8*s + .72), wide);
    const half = .5 * Math.max(height, width / aspect) / current.zoom;
    const offset = half * (.05 - .05 * wide * Math.max(0, Math.cos(yaw)) * Math.sin(2 * pitch));
    Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half - offset, bottom: -half - offset });
    camera.updateProjectionMatrix();
    const r = 22 * Math.cos(pitch);
    camera.position.set(x + Math.sin(yaw) * r, .54 + Math.sin(pitch) * 22, z + Math.cos(yaw) * r);
    // An explicit rotation also handles the straight-down plan view.
    camera.rotation.set(-pitch, yaw, 0, "YXZ");
    renderer.render(scene, camera);
    for (const { element, position } of pins) {
      projected.copy(position).project(camera);
      element.style.left = `${(1 + projected.x) * 50}%`;
      element.style.top = `${(1 - projected.y) * 50}%`;
    }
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
    target.zoom = limit(target.zoom * factor, target.span / 23, target.span / 2.7);
    request();
  }
  function orbit(dx: number, dy: number) {
    stop();
    target.yaw += dx;
    target.pitch = limit(target.pitch + dy, .36, Math.PI / 2);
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
      case "Home": goTo("all"); onReset(); break;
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
