import { imagePath, type Photo } from "../apartment";

// Only the cover is cropped. At 2:3 we can keep the full 1467px source height.
export const portraitMedia = "(max-width: 760px) and (max-aspect-ratio: 2/3)";
export const portraitSizes = "max(400px, 66.67vh)";
export const landscapeSizes = "max(100vw, 150vh)";
export const portraitWidths = [640, 978] as const;
export const tileWidths = [480, 720] as const;
export const wideWidth = 1440;
export const thumbWidth = 160;

export function previewFile(photo: Photo, width: number, portrait = false) {
  return `${photo.slug}-${portrait ? "portrait-" : ""}${width}.webp`;
}

export function previewPath(photo: Photo, width: number, portrait = false) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/previews/${previewFile(photo, width, portrait)}`;
}

export function portraitSources(photo: Photo) {
  return portraitWidths.map(w => `${previewPath(photo, w, true)} ${w}w`).join(", ");
}

export function landscapeSources(photo: Photo) {
  return [
    `${imagePath(photo, "-md")} 980w`,
    `${previewPath(photo, wideWidth)} ${wideWidth}w`,
    `${imagePath(photo)} ${photo.width}w`,
  ].join(", ");
}

export function tileSources(photo: Photo) {
  return [
    `${imagePath(photo, "-sm")} 320w`,
    ...tileWidths.map(w => `${previewPath(photo, w)} ${w}w`),
    landscapeSources(photo),
  ].join(", ");
}
