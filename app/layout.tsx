import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/newsreader/standard.css";
import "@fontsource-variable/newsreader/standard-italic.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Preslav Central Apartment | Varna Old Town, Bulgaria",
  description:
    "A one-bedroom apartment for up to four guests on Preslav Street in Varna’s Old Town. Explore the rooms in 3D, see the photos and choose where to book.",
  openGraph: {
    title: "Preslav Central Apartment · Varna, Bulgaria",
    description: "A private balcony, a double bedroom and space for four near the Black Sea.",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#26362f" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
