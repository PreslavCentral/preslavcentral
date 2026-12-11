import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { photoFile, slides } from "../apartment";
import { property } from "../property";
import { card } from "../site";

export const dynamic = "force-static";

// Render a self-contained social card during the static export. The artwork
// only contains the property name and city. Each page supplies its own copy.
export async function GET() {
  const root = process.cwd();
  const font = (style: string) => readFile(join(root,
    `node_modules/@fontsource/newsreader/files/newsreader-latin-400-${style}.woff`));
  const [normal, italic, logo, photo] = await Promise.all([
    font("normal"),
    font("italic"),
    readFile(join(root, "app/icon.svg")),
    // ImageResponse expects a JPEG or PNG source. The gallery uses WebP.
    sharp(join(root, "public", photoFile(slides[0], "-md"))).png().toBuffer(),
  ]);
  const words = property.name.split(" ");
  const { width, height } = card;
  const layout = new ImageResponse(
    <div style={{ display: "flex", width, height, background: "#23372f", color: "#fff8e8" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 418, height, alignItems: "center",
        justifyContent: "center", fontFamily: "Newsreader" }}>
        <img src={`data:image/svg+xml;base64,${logo.toString("base64")}`} width={86} height={86} alt="" />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center",
          fontSize: 76, letterSpacing: -2, lineHeight: 1, marginTop: 48 }}>
          {words.map((word, i) => (
            <div key={word} style={{ fontStyle: i === words.length - 1 ? "italic" : "normal" }}>{word}</div>
          ))}
        </div>
        <div style={{ width: 64, height: 2, background: "#d3ad6d", margin: "36px 0" }} />
        <div style={{ fontSize: 25, letterSpacing: 6, marginLeft: 6 }}>
          {property.address.addressLocality.toUpperCase()}
        </div>
      </div>
      <img src={`data:image/png;base64,${photo.toString("base64")}`} alt=""
        width={width - 418} height={height} style={{ objectFit: "cover", objectPosition: "87% 50%" }} />
    </div>,
    {
      width, height,
      fonts: [
        { name: "Newsreader", data: normal, style: "normal", weight: 400 },
        { name: "Newsreader", data: italic, style: "italic", weight: 400 },
      ],
    },
  );
  const jpeg = await sharp(await layout.arrayBuffer()).jpeg({ quality: 90 }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": card.type } });
}
