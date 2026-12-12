# Preslav Central Apartment

A single-page Next.js and React site for the apartment at 37 Preslav Street, Varna. The production build is static. It uses Motion for interface transitions and Three.js for a rotatable apartment model.

## Run locally

Use Node.js 22 and npm. From the directory containing `package.json`, run `npm ci` followed by `npm run dev`. Open the local URL printed in the terminal.

## Build and host

1. Run `npm run typecheck` and `npm run build`.
2. Run `npm run preview` to serve the generated `out/` directory locally.
3. Upload the **contents** of `out/` to the web root of a static host. Keep `_next/`, `photos/` and all generated route files. On a build-based host, use `npm ci`, `npm run build` and the output directory `out`.

The default build serves the site at the domain root. For a subdirectory, set `NEXT_PUBLIC_BASE_PATH` to a path such as `/preslav-central` before building. Serve the files over HTTP or HTTPS. The site does not require a Node.js server, database or API keys in production.

## Deploy to GitHub Pages

1. Use this project directory as the root of the GitHub repository so `.github/workflows/` and `package.json` are at the top level.
2. In the repository's [Pages settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow), select **GitHub Actions** under **Build and deployment → Source**.
3. Push to `main` or select **Actions → Deploy to GitHub Pages → Run workflow**. The deployment job links to the published site.

The [workflow](.github/workflows/deploy-pages.yml) reads the site path from GitHub Pages, checks the TypeScript, builds the static site and publishes only `out/`. Run it again if you change the Pages domain so the asset URLs match the new address.

## Languages

The homepage checks browser preferences in order, matching regional variants to their base language. English is the fallback. Each language also has a static URL such as `/en/`, `/bg/` or `/uk/` that always opens in that language. The language menu keeps the current section in the URL. Language selection uses no cookies, browser storage or geolocation.

Edit the JSON dictionaries in `app/i18n/` together. English defines the keys. Each heading uses `*` before its italic text, and `{count}` is the gallery size. The build checks the dictionaries before compilation and checks the exported language pages and browser matching afterward. The Pages workflow sets `SITE_URL` to the full site address, including the repository path, for canonical and alternate language links.

## Search and link previews

The default export uses `https://preslavcentral.com` for public URLs. For another host, set `SITE_URL` to the public address including the same subdirectory used for `NEXT_PUBLIC_BASE_PATH`. The build normalizes public metadata to HTTPS. The language selector at `/` points to `/en/` as its canonical page. Each language page has its own canonical link.

The export includes `robots.txt`, `sitemap.xml` with language and image entries, and `preslav-central-varna.jpg`, the 1200 × 630 sharing card rendered from the first slide, logo and local font. The card needs no server or external image service. The structured data links each localized page to the same apartment and website.

`npm run build` runs `npm run check:seo` after export. To check an existing `out/` again, run the latter with the same environment. On the public domain, check the final robots response after deployment since Cloudflare may append managed rules. A project subdirectory cannot set the host's root robots policy.

## Updating the site

- The header and footer use the `preslav` group in [public/logo.svg](public/logo.svg). The browser tab and sharing card use [app/icon.svg](app/icon.svg), with wider gaps for small sizes. The previous [logo](branding/old_logo.svg) and [icon](branding/old_icon.svg) are archived outside the public site.
- `app/property.json` contains confirmed property facts. The map link and geographic coordinates in the structured data use the same location. `app/apartment.ts` holds the booking URLs, room list and photo catalogue.
- Each language uses `{guests}` for capacity and `{area}` for square metres. The build chooses the appropriate singular or plural labels for the headline counts.
- Each full-size photo under `public/photos/` has a 320 px thumbnail and a 980 px medium version. The static route in `app/previews/[file]/route.ts` uses Sharp to generate smaller slideshow thumbnails, phone crops and additional gallery sizes from the originals during export. The full-screen gallery always uses the originals. The fonts are bundled by Next.js through Fontsource.
- `app/model/plan.ts` follows the owner's layout sketch, with the entrance at the bottom. It defines the walls, openings, floors and balconies. `app/model/apartment.ts` places the furniture using the sketch and listing photos. All dimensions are approximate.
- `app/model/viewer.ts` defines the camera angles and controls. Drag or use the arrow keys to rotate, zoom with plus and minus or reset with Home. Browsers without WebGL show photos. To restore the hidden **Floor plan** button, set `showFloorPlan` to `true` in `app/tour.tsx`.

### Neighbourhood map

The illustrated map uses a local image based on [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and original drawings in `public/varna-landmarks.svg`. The apartment marker uses `app/property.json`. The walking links and landmarks share `app/nearby.json`. The map uses the coordinates in `destination` unless a separate `pin` is set in latitude, longitude order. Use a pin for named destinations or to centre a drawing on a large site while directing walkers to its entrance.

To refresh the background, save the [Old Town OSM export](https://api.openstreetmap.org/api/0.6/map.json?bbox=27.9053,43.1932,27.9268,43.2099) outside the repository. Run `node scripts/render-map.mjs path/to/export.json` from the project directory and inspect the shoreline and markers before committing `public/varna-old-town.webp`. Normal builds use the checked-in artwork and make no requests for map data.

### Opening the second bedroom

When both spaces are ready, set `secondBedroomAvailable` to `true` in `app/property.json`. This adds a bedroom and its balcony, switches the translated copy and metadata, opens the 3D doors and removes the shading and closure notice. Set `maxGuests` separately to the confirmed limit. Check `beds`, `floorAreaM2` and amenities against the new layout. Add the new photographs, room views and furniture using the actual furnishings, and update availability and listing details on the booking platforms separately.

## Listing sources

[Airbnb](https://www.airbnb.com/rooms/1821293261860911094) and [Varna Holiday](https://varnaholiday.bg/listing/preslav-central-apartment/) provided the room descriptions and photo references. The gallery uses Varna Holiday's high-resolution originals with locally generated responsive sizes. The site links directly to both listings and [Booking.com](https://www.booking.com/hotel/bg/stylish-1br-in-varna-old-town-balcony-center.en-gb.html). The owner confirmed the floor area recorded in `app/property.json`.
