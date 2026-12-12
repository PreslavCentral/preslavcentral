import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type Paint = (ctx: CanvasRenderingContext2D, size: number) => void;
function texture(paint: Paint, size = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paint(canvas.getContext("2d")!, size);
  const result = new THREE.CanvasTexture(canvas);
  result.anisotropy = 4;
  result.colorSpace = THREE.SRGBColorSpace;
  return result;
}

// The oak strips run in opposing pairs, as in the herringbone in the photos.
function parquet(ctx: CanvasRenderingContext2D, size: number) {
  ctx.fillStyle = "#ab7a4f";
  ctx.fillRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2);
  ctx.rotate(Math.PI / 4);
  const colors = ["#cb9158", "#d8a46e", "#c5874f", "#e0ad77", "#dca067", "#d29760"];
  let seed = 42;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const plank = 8;
  function strip(x: number, z: number, vertical: boolean) {
    ctx.save();
    ctx.translate(x * plank, z * plank);
    if (vertical) ctx.rotate(Math.PI / 2);
    ctx.fillStyle = colors[Math.floor(random() * colors.length)];
    ctx.fillRect(0, 0, 5 * plank - .44, plank - .45);
    ctx.fillStyle = "#6d391815";
    for (let i = 0; i < 5; i++) ctx.fillRect(random() * 12, random() * 7, random() * 26, .6);
    ctx.restore();
  }
  for (let i = -20; i <= 20; i++) {
    for (let j = -110; j < 110; j++) {
      const x = 10 * i - j;
      if (Math.abs(x) > 105) continue;
      strip(x, j, false);
      strip(x + 6, j, true);
    }
  }
}

function linen(ctx: CanvasRenderingContext2D, size: number) {
  ctx.fillStyle = "#fbf3e3";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#c2ad91";
  ctx.lineWidth = 3;
  for (const i of [12, 23]) ctx.strokeRect(i, i, size - i * 2, size - i * 2);
  ctx.translate(size / 2, size / 2);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = "#dacfc040";
  for (let i = -400; i < 400; i += 40) {
    ctx.beginPath();
    ctx.moveTo(i, -400); ctx.lineTo(i, 400);
    ctx.moveTo(-400, i); ctx.lineTo(400, i);
    ctx.stroke();
  }
}

function shadow(ctx: CanvasRenderingContext2D, size: number) {
  const c = size / 2;
  const shade = ctx.createRadialGradient(c, c, 0, c, c, c);
  shade.addColorStop(0, "#301b10a3");
  shade.addColorStop(.48, "#301b1066");
  shade.addColorStop(1, "#301b1000");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, size, size);
}

type Point = [number, number, number];
type Batch = { geometry: THREE.BufferGeometry; matrices: THREE.Matrix4[]; colors: THREE.Color[] };

// Taper both faces to a thin seam, leaving the four corners slightly proud.
function pillowGeometry() {
  const geometry = new THREE.BoxGeometry(1, 1, 1, 12, 12, 2);
  const p = geometry.attributes.position;
  for (let i=0; i<p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const u = 1-4*x*x, v = 1-4*y*y;
    p.setXYZ(i, x*(1-.06*v-.04*Math.abs(z)), y*(1-.06*u-.04*Math.abs(z)),
      z*(.09+.91*Math.sqrt(u*v)) + .14*x*y);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function hatch(ctx: CanvasRenderingContext2D, size: number) {
  ctx.fillStyle = "#a4b2ae";
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = "#bdc8c4";
  ctx.lineWidth = 3;
  for (let i = -size; i < size; i += size / 16) {
    ctx.beginPath();
    ctx.moveTo(i, size);
    ctx.lineTo(i + size, 0);
    ctx.stroke();
  }
}

export function modelKit() {
  const root = new THREE.Group();
  const batches = new Map<string, Batch>();
  const transform = new THREE.Object3D();
  const plane = new THREE.PlaneGeometry(1, 1);
  const shade = new THREE.MeshBasicMaterial({ map: texture(shadow, 128), transparent: true, depthWrite: false });
  const rug = new THREE.MeshStandardMaterial({ map: texture(linen) });
  const wood = new THREE.MeshStandardMaterial({ map: texture(parquet, 1024) });
  const closed = new THREE.MeshStandardMaterial({ map: texture(hatch) });
  const white = new THREE.MeshStandardMaterial({ roughness: .84 });
  const placement = new THREE.Matrix4();

  // Place a suite of furniture in a room while retaining its local axes.
  function place(x: number, z: number, yaw: number, sx: number, sz: number, draw: () => void) {
    placement.makeRotationY(yaw).scale(new THREE.Vector3(sx, 1, sz)).setPosition(x, 0, z);
    draw();
    placement.identity();
  }

  // Batch the many small fittings into a handful of instanced draw calls.
  function add(key: string, geometry: () => THREE.BufferGeometry, color: string) {
    let batch = batches.get(key);
    if (!batch) {
      batch = { geometry: geometry(), matrices: [], colors: [] };
      batches.set(key, batch);
    }
    transform.updateMatrix();
    batch.matrices.push(transform.matrix.clone().premultiply(placement));
    batch.colors.push(new THREE.Color(color));
  }

  function finish() {
    batches.forEach(({ geometry, matrices, colors }) => {
      const mesh = new THREE.InstancedMesh(geometry, white, matrices.length);
      matrices.forEach((matrix, index) => {
        mesh.setMatrixAt(index, matrix);
        mesh.setColorAt(index, colors[index]);
      });
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
    });
    return root;
  }

  // The vertical coordinate is the bottom face, measured from the floor.
  function box(color: string, x: number, y: number, z: number, w: number, h: number, d: number,
    radius = 0, yaw = 0, tilt = 0, pitch = 0) {
    transform.position.set(x, y + h / 2, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(pitch, yaw, tilt, "YXZ");
    if (!radius) add("cube", () => new THREE.BoxGeometry(), color);
    else add("soft" + radius, () => new RoundedBoxGeometry(1, 1, 1, 2, radius), color);
  }

  function cylinder(color: string, x: number, y: number, z: number, r: number, h: number, rTop = r) {
    transform.position.set(x, y + h / 2, z);
    transform.scale.set(r, h, r);
    transform.rotation.set(0, 0, 0);
    add("round" + rTop / r, () => new THREE.CylinderGeometry(rTop / r, 1, 1, 24), color);
  }
  function ball(color: string, x: number, y: number, z: number, w: number, h: number, d: number) {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(0, 0, 0);
    add("ball", () => new THREE.SphereGeometry(1, 18, 12), color);
  }
  function pillow(color: string, x: number, y: number, z: number, w: number, h: number, d: number,
    pitch: number, tilt: number) {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(pitch, 0, tilt, "YXZ");
    add("pillow", pillowGeometry, color);
  }
  function rod(color: string, a: Point, b: Point, thickness: number, sides = 10) {
    const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
    transform.position.lerpVectors(start, end, .5);
    transform.scale.set(thickness, start.distanceTo(end), thickness);
    transform.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.sub(start).normalize());
    add("rod" + sides, () => new THREE.CylinderGeometry(1, 1, 1, sides), color);
  }
  function mat(type: "wood" | "rug" | "shade" | "closed", x: number, y: number, z: number, w: number, d: number) {
    const mesh = new THREE.Mesh(plane, { wood, rug, shade, closed }[type]);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.set(w, d, 1);
    mesh.position.set(x, y, z);
    mesh.applyMatrix4(placement);
    mesh.receiveShadow = type !== "shade";
    root.add(mesh);
  }
  function contact(x: number, z: number, w: number, d: number, y = .025) {
    mat("shade", x, y, z, w, d);
  }

  // The mirror and cabinet glass share a soft reflection of the warm floor.
  function glassPane(x: number, y: number, z: number, w: number, h: number, opacity = 1) {
    const map = texture((ctx, size) => {
      const sheen = ctx.createLinearGradient(0, 0, size*.48, size);
      sheen.addColorStop(0, "#a5b0b5");
      sheen.addColorStop(.32, "#d3dcde");
      sheen.addColorStop(.33, "#edf1f0");
      sheen.addColorStop(.45, "#e0e7e7");
      sheen.addColorStop(.46, "#bac6c9");
      sheen.addColorStop(.72, "#a5afb0");
      sheen.addColorStop(1, "#b59d83");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, size, size);
    }, 128);
    const glass = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({
      map, opacity, transparent: opacity < 1, depthWrite: opacity === 1,
    }));
    glass.position.set(x, y+h/2, z);
    glass.scale.set(w, h, 1);
    glass.applyMatrix4(placement);
    root.add(glass);
  }

  return { box, cylinder, ball, pillow, rod, mat, contact, glassPane, place, finish };
}

export type Kit = ReturnType<typeof modelKit>;
