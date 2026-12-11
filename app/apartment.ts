export const providers = [
  { name: "Airbnb", url: "https://www.airbnb.com/rooms/1821293261860911094" },
  { name: "Booking.com", url: "https://www.booking.com/hotel/bg/stylish-1br-in-varna-old-town-balcony-center.en-gb.html" },
  { name: "Varna Holiday", url: "https://varnaholiday.bg/listing/preslav-central-apartment/" },
];

const rooms = ["living", "bedroom", "kitchen", "bathroom", "balcony", "entrance"] as const;
export type Room = (typeof rooms)[number];

const catalog = [
  { id: 5575, room: "living" },
  { id: 5544, room: "bedroom" },
  { id: 5505, room: "kitchen" },
  { id: 5541, room: "bathroom" },
  { id: 5571, room: "balcony" },
  { id: 5520, room: "living" },
  { id: 5578, room: "living" },
  { id: 5581, room: "living" },
  { id: 5585, room: "living" },
  { id: 5588, room: "living" },
  { id: 5556, room: "bedroom" },
  { id: 5559, room: "bedroom" },
  { id: 5553, room: "bedroom" },
  { id: 5609, room: "bedroom" },
  { id: 5508, room: "kitchen" },
  { id: 5592, room: "kitchen" },
  { id: 5603, room: "kitchen" },
  { id: 5538, room: "bathroom" },
  { id: 5535, room: "bathroom" },
  { id: 5573, room: "balcony" },
  { id: 5633, room: "balcony" },
  { id: 5634, room: "balcony" },
  { id: 5562, room: "entrance" },
  { id: 5568, room: "entrance" },
] as const satisfies readonly { id: number; room: Room }[];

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
export const directions = "https://www.google.com/maps/search/?api=1&query=43.200806971%2C27.9157077465";

export const imagePath = (id: number, size: "" | "-md" | "-sm" = "") =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/photos/${id}${size}.webp`;

export const numberLabel = (value: number) => String(value).padStart(2, "0");
export const wrap = (index: number, length: number) => (index + length) % length;
