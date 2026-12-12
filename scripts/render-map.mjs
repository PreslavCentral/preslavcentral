// Optional, offline artwork refresh. The static build serves the finished WebP.
// Input is an OpenStreetMap JSON export of Varna Old Town (see README).
import { readFileSync } from "node:fs";
import sharp from "sharp";
import nearby from "../app/nearby.json" with { type: "json" };

const { west, east, north, south } = nearby.mapBounds;
const { elements } = JSON.parse(readFileSync(process.argv[2], "utf8"));
const points = new Map();
const ways = [];
for (const { type, id, lon, lat, nodes, tags = {} } of elements) {
  if (type === "node") {
    const x = 600 * (lon - west) / (east - west);
    const y = 620 * (north - lat) / (north - south);
    points.set(id, `${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  if (type === "way") ways.push({ id, nodes, tags });
}

function paths(filter, attributes, close = false) {
  const d = ways.filter(w => filter(w.tags)).map(w =>
    "M" + w.nodes.map(id => points.get(id)).join(" ") + (close ? "Z" : "")
  ).join("");
  return `<path d="${d}" ${attributes}/>`;
}
const areas = (filter, fill) => paths(filter, `fill="${fill}"`, true);
const lines = (filter, stroke, width) => paths(filter, `fill="none" stroke="${stroke}" stroke-width="${width}"`);

// The two stretches of coastline leave the frame on opposite sides of the breakwater.
// Keep the water on the right of each directed way and close it outside the frame.
function shoreline(...ids) {
  return ids.flatMap(id => {
    const way = ways.find(w => w.id === id && w.tags.natural === "coastline");
    if (!way) throw new Error(`Check the coastline around OSM way ${id} before refreshing`);
    return way.nodes.map(node => points.get(node));
  }).join(" ");
}
const water = `M${shoreline(930586385, 111567825, 696302579)}L460 1000H-1000Z
  M${shoreline(1237630524)}H900V1000H490Z`;
const mainRoad = t => ["primary", "secondary", "tertiary", "primary_link", "secondary_link"].includes(t.highway);
const park = t => ["park", "garden"].includes(t.leisure) || t.natural === "wood";
const ripples = Array.from({ length: 23 }, (_, i) =>
  `<path d="M${-12 + (i*89 % 126)} ${194+i*19} ${"q5 -3 10 0t10 0".repeat(32)}" />`
).join("");

const svg = `<svg width="1800" height="1860" viewBox="0 0 600 620" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
  <defs>
    <linearGradient id="sea" x1="0" y1="0" x2="0.25" y2=".7">
      <stop stop-color="#b9dbd8"/><stop offset="1" stop-color="#94c3c5"/>
    </linearGradient>
    <clipPath id="bay"><path d="${water}"/></clipPath>
    <pattern id="leaves" width="22" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(29)">
      <rect width="22" height="18" fill="#becfb2"/>
      <circle cx="5" cy="5" r="3" fill="#b3c6a7"/><circle cx="17" cy="12" r="4" fill="#c8d6b8"/>
    </pattern>
  </defs>
  <rect width="600" height="620" fill="#eee6d8"/>
  ${areas(t => t.landuse === "harbour" || t.landuse === "railway", "#e9dfcd")}
  ${areas(t => t.natural === "beach", "#f4d39c")}
  ${areas(park, "url(#leaves)")}
  ${areas(t => t.landuse === "grass", "#cdd9bc")}
  ${areas(t => t.building && t.building !== "roof", "#e3d9c8")}
  ${areas(t => t.natural === "water" || t.leisure === "swimming_pool", "#aed0ce")}
  ${lines(t => t.railway === "rail", "#d4c9b6", 1.1)}
  ${lines(t => t.highway === "service" && t.service !== "parking_aisle", "#f9f4e9", 1.7)}
  ${lines(t => ["path", "footway", "steps"].includes(t.highway), "#faf6ea", 1.1)}
  ${lines(t => ["pedestrian", "residential", "unclassified"].includes(t.highway), "#fffdf7", 3.3)}
  ${lines(mainRoad, "#dccfb9", 7.1)}
  ${lines(mainRoad, "#fffdf6", 5.5)}
  <g clip-path="url(#bay)">
    <rect width="600" height="620" fill="url(#sea)"/>
    <path d="${water}" fill="none" stroke="#d1e9de" stroke-width="19" opacity=".48"/>
    <path d="${water}" fill="none" stroke="#f7ffed" stroke-width="5" opacity=".7"/>
    <g fill="none" stroke="#fffff5" stroke-width="1.3" stroke-dasharray="24 58 36 121" opacity=".48">${ripples}</g>
  </g>
</svg>`;
await sharp(Buffer.from(svg)).webp({ quality: 90 }).toFile("public/varna-old-town.webp");
