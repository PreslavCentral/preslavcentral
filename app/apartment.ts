export const providers = [
  { name: "Airbnb", url: "https://www.airbnb.com/rooms/1821293261860911094" },
  { name: "Booking.com", url: "https://www.booking.com/hotel/bg/stylish-1br-in-varna-old-town-balcony-center.en-gb.html" },
  { name: "Varna Holiday", url: "https://varnaholiday.bg/listing/preslav-central-apartment/" },
];

export const rooms = {
  living: "Living room",
  bedroom: "Bedroom",
  kitchen: "Kitchen",
  bathroom: "Bathroom",
  balcony: "Balcony & street",
  entrance: "Entrance",
} as const;

export type Room = keyof typeof rooms;
export type Photo = {
  id: number;
  room: Room;
  title: string;
  alt: string;
};

const catalog = [
  { id: 5575, room: "living", title: "Living room", alt: "Sunlight through the tall windows, with a tufted sofa and a yellow armchair" },
  { id: 5544, room: "bedroom", title: "Bedroom", alt: "Double bed with a blue throw beside the glazed balcony door" },
  { id: 5505, room: "kitchen", title: "Kitchen", alt: "Oak dining table and teal chairs in the fitted kitchen" },
  { id: 5541, room: "bathroom", title: "Bathroom", alt: "Walk-in shower and illuminated mirror in the marble-tiled bathroom" },
  { id: 5571, room: "balcony", title: "Balcony view", alt: "Old Town rooftops and the tree-lined street seen from the balcony" },
  { id: 5520, room: "living", title: "Living and dining", alt: "The sofa and guitar beside the wide opening into the kitchen" },
  { id: 5578, room: "living", title: "Living room", alt: "Acoustic guitar, TV and herringbone parquet in the living room" },
  { id: 5581, room: "living", title: "Sofa bed", alt: "The tufted sofa bed and reading chair beneath framed paintings" },
  { id: 5585, room: "living", title: "Reading chair", alt: "Yellow wingback chair and floor lamp" },
  { id: 5588, room: "living", title: "Guitar", alt: "Acoustic guitar in the living room" },
  { id: 5556, room: "bedroom", title: "Double bed", alt: "Blue cushions and a car print over the double bed" },
  { id: 5559, room: "bedroom", title: "Bedroom", alt: "The wardrobe, chest of drawers and reading nook opposite the bed" },
  { id: 5553, room: "bedroom", title: "Reading nook", alt: "A tucked-away chair and a side table beside the bedroom window" },
  { id: 5609, room: "bedroom", title: "Bedside", alt: "Black bedside lamp beside the double bed" },
  { id: 5508, room: "kitchen", title: "Dining area", alt: "Dining space for four with a fridge, oven and dishwasher beyond" },
  { id: 5592, room: "kitchen", title: "Coffee corner", alt: "Pod coffee machine and kettle on the kitchen counter" },
  { id: 5603, room: "kitchen", title: "Laundry", alt: "Front-loading washing machine inside a kitchen cabinet" },
  { id: 5538, room: "bathroom", title: "Bathroom", alt: "Washbasin, vanity storage, illuminated mirror and toilet" },
  { id: 5535, room: "bathroom", title: "Shower", alt: "Handheld shower with a high window and large wall tiles" },
  { id: 5573, room: "balcony", title: "Private balcony", alt: "Narrow tiled balcony with a metal railing overlooking the trees" },
  { id: 5633, room: "balcony", title: "Preslav Street", alt: "Apartment building on tree-lined Preslav Street in Varna" },
  { id: 5634, room: "balcony", title: "The neighbourhood", alt: "The street and local shops outside the apartment" },
  { id: 5562, room: "entrance", title: "Entrance hall", alt: "Wooden bench, coat hooks and storage beside the entrance" },
  { id: 5568, room: "entrance", title: "Hallway", alt: "Hallway mirror and wood doors to the kitchen and bedroom" },
] as const satisfies readonly Photo[];

type PhotoId = typeof catalog[number]["id"];
export function getPhoto(id: PhotoId): Photo {
  return catalog.find(photo => photo.id === id)!;
}

export const slides = ([5575, 5544, 5505, 5541, 5571] as const).map(getPhoto);
export const galleryTiles = ([5520, 5556, 5505, 5541, 5573] as const).map(getPhoto);
export const photos: Photo[] = Object.keys(rooms).flatMap(room =>
  catalog.filter(photo => photo.room === room)
);
export const directions = "https://www.google.com/maps/search/?api=1&query=43.200806971%2C27.9157077465";

export const imagePath = (id: number, size: "" | "-md" | "-sm" = "") =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/photos/${id}${size}.webp`;

export const numberLabel = (value: number) => String(value).padStart(2, "0");
export const wrap = (index: number, length: number) => (index + length) % length;
