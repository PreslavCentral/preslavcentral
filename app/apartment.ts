import { property } from "./property";

export const providers = [
  { name: "Airbnb", url: "https://www.airbnb.com/rooms/1821293261860911094" },
  { name: "Booking.com", url: "https://www.booking.com/hotel/bg/stylish-1br-in-varna-old-town-balcony-center.en-gb.html" },
  { name: "Varna Holiday", url: "https://varnaholiday.bg/listing/preslav-central-apartment/" },
];

const rooms = ["living", "bedroom", "kitchen", "bathroom", "balcony", "entrance"] as const;
export type Room = (typeof rooms)[number];

const catalog = [
  { id: 5575, room: "living", slug: "preslav-central-living-room-varna", width: 2200, height: 1467 },
  { id: 5544, room: "bedroom", slug: "bedroom-balcony-door", width: 2200, height: 1467 },
  { id: 5505, room: "kitchen", slug: "kitchen-oak-dining-table", width: 2200, height: 1467 },
  { id: 5541, room: "bathroom", slug: "bathroom-walk-in-shower", width: 2200, height: 1467 },
  { id: 5571, room: "balcony", slug: "balcony-view-varna-old-town", width: 2200, height: 1467 },
  { id: 5520, room: "living", slug: "open-plan-living-and-dining-room", width: 2200, height: 1467 },
  { id: 5578, room: "living", slug: "living-room-guitar-and-parquet", width: 2200, height: 1467 },
  { id: 5581, room: "living", slug: "living-room-sofa-bed", width: 2200, height: 1467 },
  { id: 5585, room: "living", slug: "yellow-reading-chair", width: 1467, height: 2200 },
  { id: 5588, room: "living", slug: "acoustic-guitar", width: 2200, height: 1467 },
  { id: 5556, room: "bedroom", slug: "bedroom-double-bed", width: 2200, height: 1467 },
  { id: 5559, room: "bedroom", slug: "bedroom-wardrobe", width: 2200, height: 1467 },
  { id: 5553, room: "bedroom", slug: "bedroom-reading-nook", width: 1467, height: 2200 },
  { id: 5609, room: "bedroom", slug: "bedside-lamp", width: 2200, height: 1467 },
  { id: 5508, room: "kitchen", slug: "dining-area-for-four", width: 2200, height: 1467 },
  { id: 5592, room: "kitchen", slug: "kitchen-coffee-corner", width: 2200, height: 1466 },
  { id: 5603, room: "kitchen", slug: "kitchen-washing-machine", width: 1467, height: 2200 },
  { id: 5538, room: "bathroom", slug: "bathroom-vanity", width: 2200, height: 1467 },
  { id: 5535, room: "bathroom", slug: "walk-in-shower-window", width: 1467, height: 2200 },
  { id: 5573, room: "balcony", slug: "private-balcony", width: 2200, height: 1467 },
  { id: 5633, room: "balcony", slug: "preslav-street-apartment-building", width: 2200, height: 1466 },
  { id: 5634, room: "balcony", slug: "varna-old-town-shops", width: 2200, height: 1467 },
  { id: 5562, room: "entrance", slug: "entrance-hall-bench", width: 2200, height: 1467 },
  { id: 5568, room: "entrance", slug: "hallway-mirror", width: 2200, height: 1467 },
] as const satisfies readonly { id: number; room: Room; slug: string; width: number; height: number }[];

export type Photo = (typeof catalog)[number];
type PhotoId = typeof catalog[number]["id"];
export function getPhoto(id: PhotoId): Photo {
  return catalog.find(photo => photo.id === id)!;
}

export const slides = ([5575, 5544, 5505, 5541, 5571] as const).map(getPhoto);
export const galleryTiles = ([5520, 5556, 5505, 5541, 5573] as const).map(getPhoto);
export const photos: Photo[] = rooms.flatMap(room =>
  catalog.filter(photo => photo.room === room)
);
const mapOrigin = encodeURIComponent(`${property.geo.latitude},${property.geo.longitude}`);
export const directions = `https://www.google.com/maps/search/?api=1&query=${mapOrigin}`;
export const walkingDirections = (destination: string) =>
  `https://www.google.com/maps/dir/?api=1&origin=${mapOrigin}&destination=${encodeURIComponent(destination)}&travelmode=walking`;

export const photoFile = (photo: Photo, size: "" | "-sm" | "-md" = "") =>
  `photos/${photo.slug}${size}.webp`;

export const imagePath = (photo: Photo, size: "" | "-sm" | "-md" = "") =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${photoFile(photo, size)}`;

export const numberLabel = (value: number) => String(value).padStart(2, "0");
export const wrap = (index: number, length: number) => (index + length) % length;
