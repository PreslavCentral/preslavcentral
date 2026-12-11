# Preslav Central Apartment

A single-page Next.js and React site for the apartment at 37 Preslav Street, Varna. The production build is static. It uses Motion for interface transitions and Three.js for a rotatable apartment model.

## Run locally

Use Node.js 22 and npm. From the directory containing `package.json`, run `npm ci` followed by `npm run dev`. Open the local URL printed in the terminal.

## Build and host

1. Run `npm run typecheck` and `npm run build`.
2. Run `npm run preview` to serve the generated `out/` directory locally.
3. Upload the **contents** of `out/` to the web root of a static host. Keep `_next/`, `photos/` and all generated route files. On a build-based host, use `npm ci`, `npm run build` and the output directory `out`.

The site uses paths relative to the domain root. Serving it under a subdirectory requires adapting the Next.js base path and the photo URLs. Serve the files over HTTP or HTTPS. The site does not require a Node.js server, database or API keys in production.

## Updating the site

- `app/apartment.ts` holds the three booking URLs, the map destination, the room list and the photo catalogue. Use the booking providers to change prices and availability.
- `app/experience.tsx` contains the amenities, location and house information. Update the structured property data in `app/page.tsx` if the occupancy or room count changes.
- Each full-size photo under `public/photos/` has a 320 px thumbnail and a 980 px medium version. The fonts are bundled by Next.js through Fontsource.
- `app/model/apartment.ts` defines the floor, walls, furniture and finishes. `app/model/viewer.ts` defines the camera angles and controls. The model loads when the visitor approaches the tour. Visitors can drag, use the arrow keys, zoom with plus and minus or reset with Home. Browsers without WebGL show photos.
- The 3D cutaway is a visual interpretation of the listing photography. Dimensions, the corridor, door positions and the relationship of the bathroom to the hall are estimates. Use a measured floor plan for architectural work.

## Listing sources

[Airbnb](https://www.airbnb.com/rooms/1821293261860911094) and [Varna Holiday](https://varnaholiday.bg/listing/preslav-central-apartment/) provided the room descriptions and photo references. The gallery uses Varna Holiday's high-resolution originals with locally generated responsive sizes. [Booking.com](https://www.booking.com/hotel/bg/stylish-1br-in-varna-old-town-balcony-center.en-gb.html) lists the flat at 646 square feet, approximately 60 square metres. The site links directly to all three listings.
