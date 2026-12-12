import { join } from "node:path";
import sharp from "sharp";
import { galleryTiles, photoFile, slides, type Photo } from "../../apartment";
import { portraitWidths, previewFile, thumbWidth, tileWidths, wideWidth } from "../variants";

export const dynamic = "force-static";
export const dynamicParams = false;

// Generate ordinary WebP files during export. The full-size gallery stays untouched.
const previews = new Map<string, { photo: Photo; width: number; portrait: boolean }>();
function add(photo: Photo, width: number, portrait = false) {
  previews.set(previewFile(photo, width, portrait), { photo, width, portrait });
}
for (const photo of slides) {
  add(photo, thumbWidth);
  add(photo, wideWidth);
  for (const width of portraitWidths) add(photo, width, true);
}
for (const photo of galleryTiles) {
  add(photo, wideWidth);
  for (const width of tileWidths) add(photo, width);
}

export function generateStaticParams() {
  return Array.from(previews.keys(), file => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const preview = previews.get((await params).file);
  if (!preview) return new Response(null, { status: 404 });
  const { photo, width, portrait } = preview;
  const image = sharp(join(process.cwd(), "public", photoFile(photo)));
  if (portrait) {
    // Keep the same focal point as object-position: 63% center on a phone.
    const cropWidth = Math.round(photo.height * 2 / 3);
    image.extract({ left: Math.round((photo.width - cropWidth) * .63), top: 0,
      width: cropWidth, height: photo.height });
  }
  const data = await image.resize(width).webp({ quality: width === thumbWidth ? 78 : 86 }).toBuffer();
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/webp" } });
}
