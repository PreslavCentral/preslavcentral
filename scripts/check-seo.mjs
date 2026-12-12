import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { load } from "cheerio";
import { SaxesParser } from "saxes";
import sharp from "sharp";

const read = path => readFileSync(path, "utf8");
const json = path => JSON.parse(read(path));
const settings = json("app/property.json");
const { cafe, coffeeRanking, walks } = json("app/nearby.json");
const codes = Object.keys(json("app/i18n/languages.json"));
const prefix = process.env.NEXT_PUBLIC_BASE_PATH || "";
const site = new URL(process.env.SITE_URL || settings.siteUrl + prefix);
const home = `https://${site.host}${prefix}/`;
const urls = codes.map(code => home + code + "/");
const share = "preslav-central-varna.jpg";
const open = settings.secondBedroomAvailable;
assert.equal(typeof open, "boolean");
for (const value of [settings.maxGuests, settings.floorAreaM2, settings.bathrooms]) {
  assert.ok(Number.isFinite(value) && value > 0, "Missing or invalid property capacity or size");
}
assert.ok(Number.isInteger(settings.maxGuests));
for (const time of [settings.checkInTime, settings.checkOutTime]) {
  assert.match(time, /^(?:[01]\d|2[0-3]):[0-5]\d$/, "Expected local time in HH:mm format");
}

function sameLinks(actual, expected, context) {
  assert.deepEqual([...actual].sort(), [...expected].sort(), context);
}

function checkLanguages(links, context) {
  const pairs = links.toArray().map(({ attribs: a }) => a.hreflang + "=" + a.href);
  sameLinks(pairs, [...codes.map((c, i) => c + "=" + urls[i]), "x-default=" + home], context);
}

// Check the exported files independently of the components that generated them.
const robots = read("out/robots.txt");
assert.match(robots, /^User-Agent:\s*\*\s*Allow:\s*\/\s*$/im);
assert.doesNotMatch(robots, /^Disallow:\s*\//im);
assert.equal(robots.match(/^Sitemap: (.+)$/im)?.[1], home + "sitemap.xml");
const card = await sharp("out/" + share).metadata();
assert.deepEqual([card.format, card.width, card.height], ["jpeg", 1200, 630]);

const images = new Map();
const mapPath = prefix + "/varna-old-town.webp";
images.set(mapPath, await sharp("out/varna-old-town.webp").metadata());
const artwork = load(read("out/varna-landmarks.svg"), { xml: true });
const originals = [];
for (const file of readdirSync("out/photos")) {
  if (!file.endsWith(".webp")) continue;
  const dimensions = await sharp("out/photos/" + file).metadata();
  images.set(prefix + "/photos/" + file, dimensions);
  if (!/-(sm|md)\.webp$/.test(file)) originals.push(file);
}
assert.equal(originals.length, Object.keys(json("app/i18n/en.json").photos).length, "Missing gallery photos");
for (const file of originals) {
  assert.match(file, /^[a-z]+[a-z0-9-]+\.webp$/);
  for (const [suffix, width] of [["sm", 320], ["md", 980]]) {
    const path = prefix + "/photos/" + file.replace(".webp", "-" + suffix + ".webp");
    assert.equal(images.get(path)?.width, width, path);
  }
}
const photoUrls = originals.map(file => home + "photos/" + file);

for (const file of readdirSync("out/previews")) {
  const dimensions = await sharp("out/previews/" + file).metadata();
  assert.equal(dimensions.format, "webp", file);
  assert.ok(file.endsWith(`-${dimensions.width}.webp`), file);
  if (file.includes("-portrait-")) assert.equal(dimensions.height, dimensions.width * 1.5, file);
  images.set(prefix + "/previews/" + file, dimensions);
}

const xml = read("out/sitemap.xml");
new SaxesParser({ xmlns: true }).write(xml).close();
const sitemap = load(xml, { xml: true });
assert.equal(sitemap("urlset").attr("xmlns"), "http://www.sitemaps.org/schemas/sitemap/0.9");
assert.equal(sitemap("urlset").attr("xmlns:image"), "http://www.google.com/schemas/sitemap-image/1.1");
assert.equal(sitemap("urlset").attr("xmlns:xhtml"), "http://www.w3.org/1999/xhtml");
const entries = sitemap("urlset > url");
sameLinks(entries.toArray().map(e => sitemap(e).children("loc").text()), urls, "Canonical sitemap entries");
for (const entry of entries) {
  const loc = sitemap(entry).children("loc").text();
  const photos = sitemap(entry).find("image\\:image > image\\:loc").toArray().map(e => sitemap(e).text());
  sameLinks(photos, photoUrls, "Image sitemap for " + loc);
  checkLanguages(sitemap(entry).children("xhtml\\:link[rel=alternate]"), "Sitemap alternates for " + loc);
}

function checkPage(path, code) {
  const $ = load(read(path));
  const canonical = home + code + "/";
  function field(selector, attribute = "content") {
    const tag = $(selector);
    assert.equal(tag.length, 1, `${path} needs one ${selector}`);
    const value = (attribute === "text" ? tag.text() : tag.attr(attribute))?.trim();
    assert.ok(value && !/\{\w+\}|\bundefined\b/.test(value), `${path} invalid ${selector}`);
    return value;
  }
  const meta = name => field(`meta[name="${name}"]`);
  const og = name => field(`meta[property="og:${name}"]`);
  const title = field("title", "text");
  const description = meta("description");
  const labels = json("app/i18n/" + code + ".json");
  const copy = open ? labels.expanded : labels.meta;
  const wifiSpeed = `${settings.wifiMbps} Mbps`;
  const fill = text => text
    .replaceAll("{guests}", String(settings.maxGuests))
    .replaceAll("{area}", String(settings.floorAreaM2))
    .replaceAll("{wifiSpeed}", wifiSpeed)
    .replaceAll("{checkIn}", settings.checkInTime)
    .replaceAll("{checkOut}", settings.checkOutTime)
    .replaceAll("{blueZone}", labels.faq.items.parking.blueZone)
    .replaceAll("{name}", settings.name);
  assert.equal(title, settings.name + " | " + copy.title);
  assert.equal(description, fill(copy.description));
  assert.equal($("html").attr("lang"), code);
  assert.equal(field('link[rel="canonical"]', "href"), canonical);
  checkLanguages($('link[rel="alternate"][hreflang]'), "Page alternates for " + path);
  $('meta[name="robots"], meta[name="googlebot"]').each((_, tag) => {
    assert.doesNotMatch(tag.attribs.content, /\b(noindex|nofollow|none|noimageindex)\b/i, path);
  });
  assert.equal(og("url"), canonical);
  assert.equal(og("type"), "website");
  assert.equal(og("locale").split("_")[0], code);
  assert.equal(og("title"), title);
  assert.equal(og("description"), fill(copy.summary));
  assert.equal(og("image"), home + share);
  assert.equal(og("image:width"), String(card.width));
  assert.equal(og("image:height"), String(card.height));
  assert.equal(og("image:type"), "image/jpeg");
  assert.equal(meta("twitter:card"), "summary_large_image");
  for (const key of ["title", "description", "image", "image:alt"]) {
    assert.equal(meta("twitter:" + key), og(key), path);
  }

  assert.equal(field("h1", "text"), settings.name);
  assert.deepEqual($("#overview .stepper button").toArray().map(el => el.attribs["aria-label"]),
    [labels.gallery.previous, labels.hero.pauseSlideshow, labels.gallery.next], path);
  const { introduction } = labels;
  assert.equal(field(".introduction", "text"), fill(introduction.description).replace("{street}", introduction.street));
  const street = ".introduction a";
  const streetLanguage = field(street, "hreflang");
  assert.ok([code, "en"].includes(streetLanguage), `Unexpected street guide language in ${path}`);
  assert.equal(field(street, "href"), `https://visit.varna.bg/${streetLanguage}/ulica_preslav.html`);
  assert.equal(field(street, "text"), introduction.street);
  assert.equal(field(street, "target"), "_blank");
  const rooms = open ? 2 : 1;
  const counts = $(".facts li").toArray().map(el => parseInt($(el).text(), 10));
  assert.deepEqual(counts, [settings.maxGuests, rooms, settings.bathrooms], "Guest and room counts in " + path);
  assert.equal($(".closed-pin").length, open ? 0 : 1);
  assert.equal($(".model-note").text().includes(labels.tour.unavailable), !open);
  assert.ok($("main").text().includes(fill(labels.amenities.description)));
  const amenityDetails = $(".amenity-grid p").toArray().map(el => $(el).text());
  assert.ok(amenityDetails.includes(labels.items.tv.detail), path);
  assert.ok(amenityDetails.includes(wifiSpeed), `Missing ${wifiSpeed} in amenities in ${path}`);

  // Walking times and destinations must match in the exported street guide for every language.
  const { location } = labels;
  assert.equal(field(".location-view img", "src"), mapPath);
  assert.equal(field(".location-view img", "alt"), location.mapAlt);
  assert.equal(field(".map-sea", "text"), location.sea);
  assert.equal(field(".map-credit", "href"), "https://www.openstreetmap.org/copyright");
  const mapLink = new URL(field("#location .pill", "href"));
  assert.equal(mapLink.origin + mapLink.pathname, "https://www.google.com/maps/search/");
  assert.equal(mapLink.searchParams.get("query"), `${settings.geo.latitude},${settings.geo.longitude}`);
  function checkMapLink(selector, name, href) {
    assert.equal(field(selector, "href"), href);
    assert.equal(field(selector, "target"), "_blank");
    assert.equal(field(selector, "rel"), "noopener noreferrer");
    assert.equal(field(selector, "aria-label"), `${name} · ${location.maps} · ${labels.nav.newTab}`);
    assert.equal($(selector).closest('[aria-hidden="true"]').length, 0, selector);
  }
  checkMapLink("a.map-home", settings.name, mapLink.href);
  assert.equal(field("#location .prose", "text"),
    location.description.replace("{cafe}", cafe.label).replace("{ranking}", location.ranking));
  for (const [url, label] of [[cafe.href, cafe.label], [coffeeRanking.href, location.ranking]]) {
    const selector = `#location .prose a[href="${url}"]`;
    assert.equal(field(selector, "text"), label);
    assert.equal(field(selector, "target"), "_blank");
    assert.equal(field(selector, "aria-label"), `${label} · ${labels.nav.newTab}`);
  }
  assert.equal(field("#location h3", "text"), location.nearby);
  assert.equal(field("#location .walks ul + .walks-note", "text"), location.walksNote);
  const routes = $("#location li a").toArray();
  assert.equal(routes.length, Object.keys(walks).length, path);
  for (const [id, { minutes, destination }] of Object.entries(walks)) {
    const marker = `a.map-landmark[data-place="${id}"]`;
    assert.equal(field(marker, "text"), location.places[id]);
    assert.equal(field(marker + " use", "href"), prefix + "/varna-landmarks.svg#" + id);
    assert.equal(artwork(`#${id}`).length, 1, "Missing landmark artwork for " + id);
    assert.doesNotMatch(field(marker, "style"), /NaN|Infinity/);
    const link = routes.find(el => $(el).children("span").first().text() === location.places[id]);
    assert.ok(link, `Missing walk to ${id} in ${path}`);
    checkMapLink(marker, location.places[id], link.attribs.href);
    assert.equal($(link).find(".walk-time").text(), location.time.replace("{minutes}", String(minutes)), path);
    const url = new URL(link.attribs.href);
    assert.equal(url.origin + url.pathname, "https://www.google.com/maps/dir/");
    assert.equal(url.searchParams.get("api"), "1");
    assert.equal(url.searchParams.get("origin"), `${settings.geo.latitude},${settings.geo.longitude}`);
    assert.equal(url.searchParams.get("destination"), destination);
    assert.equal(url.searchParams.get("travelmode"), "walking");
  }

  // The full FAQ must be readable in the static HTML, including collapsed answers.
  assert.equal(field('nav a[href="#faq"]', "text"), labels.links.faq);
  assert.equal(field("#faq h2", "text"), labels.faq.title.replace("*", ""));
  const questions = $("#faq details").toArray();
  assert.equal(questions.length, Object.keys(labels.faq.items).length, path);
  assert.equal($("#faq details[open]").length, 0, `FAQ must start collapsed in ${path}`);
  assert.equal($('#faq details[name="faq"]').length, questions.length, `All FAQ questions must share one group in ${path}`);
  for (const [id, { question, answer }] of Object.entries(labels.faq.items)) {
    const item = questions.find(el => $(el).children("summary").text() === fill(question));
    assert.ok(item, `Missing FAQ question ${id} in ${path}`);
    const expected = open ? labels.expanded.faq[id] ?? answer : answer;
    assert.equal($(item).children("p").text(), fill(expected), `FAQ answer ${id} in ${path}`);
    if (id === "wifi") {
      assert.ok($(item).children("p").text().includes(wifiSpeed), `Missing ${wifiSpeed} in FAQ in ${path}`);
    }
    if (id === "checkTimes") {
      for (const time of [settings.checkInTime, settings.checkOutTime]) {
        assert.ok($(item).children("p").text().includes(time), `Missing time ${time} in ${path}`);
      }
    }
    if (id === "parking") {
      const link = $(item).find("p a");
      assert.equal(link.text(), labels.faq.items.parking.blueZone, path);
      const route = code === "bg" ? "за-синя-зона" : "en/blue-zone";
      assert.equal(decodeURI(link.attr("href")), `https://varnaparking.bg/${route}/`, path);
    }
  }

  // Every full-size image must be discoverable before anyone opens the gallery.
  const thumbnails = $(".thumb-strip img").toArray();
  sameLinks(thumbnails.map(el => el.attribs.src), originals.map(file => prefix + "/photos/" + file), "Gallery sources in " + path);
  sameLinks(thumbnails.map(el => el.attribs.alt), Object.values(labels.photos).map(photo => photo.alt), "Gallery alt text in " + path);
  for (const { attribs } of thumbnails) {
    assert.equal(attribs.loading, "lazy", attribs.src);
    assert.ok(attribs.sizes && attribs.srcset?.includes(" 320w"), "Missing thumbnail variant for " + attribs.src);
  }
  assert.ok($("main img").length > 0);
  const mobile = "#overview picture source";
  const cover = "#overview picture img";
  const mobileMedia = field(mobile, "media");
  const preloads = $('link[rel="preload"][as="image"][fetchpriority="high"]');
  assert.equal(preloads.length, 2, path);
  for (const [selector, media] of [[mobile, mobileMedia], [cover, "not all and " + mobileMedia]]) {
    const preload = preloads.filter((_, link) => link.attribs.media === media);
    assert.equal(preload.attr("imagesrcset"), field(selector, "srcset"), path);
    assert.equal(preload.attr("imagesizes"), field(selector, "sizes"), path);
  }
  $("img").each((_, el) => {
    const { src, alt, width, height } = el.attribs;
    const image = images.get(src);
    assert.ok(image, "Missing image " + src);
    assert.equal(+width, image.width, src);
    assert.equal(+height, image.height, src);
    const decorative = $(el).closest(".hero-thumbs button[aria-label]").length > 0;
    assert.ok(alt?.trim() || (decorative && alt === ""), "Missing alt text on " + src);
  });
  $("[srcset]").each((_, el) => {
    for (const candidate of el.attribs.srcset.split(",")) {
      const [url, size] = candidate.trim().split(/\s+/);
      assert.ok(images.has(url) && images.get(url).width + "w" === size, candidate);
    }
  });

  const graph = JSON.parse(field('script[type="application/ld+json"]', "text"))["@graph"];
  const node = type => graph.find(n => n["@type"] === type);
  const website = node("WebSite"), page = node("WebPage"), flat = node("Apartment");
  assert.equal(website.url, home);
  assert.equal(page.url, canonical);
  assert.equal(page.name, title);
  assert.equal(page.inLanguage, code);
  assert.equal(page.isPartOf["@id"], website["@id"]);
  assert.equal(page.mainEntity["@id"], flat["@id"]);
  assert.equal(flat.url, canonical);
  assert.equal(flat.name, settings.name);
  assert.equal(flat.description, description);
  assert.equal(flat.numberOfBedrooms, rooms);
  assert.equal(flat.numberOfBathroomsTotal, settings.bathrooms);
  assert.equal(flat.occupancy.maxValue, settings.maxGuests);
  assert.equal(flat.floorSize.value, settings.floorAreaM2);
  assert.deepEqual(flat.address, { "@type": "PostalAddress", ...settings.address });
  assert.deepEqual(flat.geo, { "@type": "GeoCoordinates", ...settings.geo });
  sameLinks(flat.image, photoUrls, "Structured gallery for " + path);
  const providers = $(".booking-section .providers a").toArray().map(el => el.attribs.href);
  assert.equal(providers.length, 3);
  sameLinks(flat.sameAs, providers, "Booking pages for " + path);
}
checkPage("out/index.html", "en");
for (const code of codes) checkPage(`out/${code}/index.html`, code);
console.log(`SEO checks passed for the landing page, ${codes.length} translations, ${originals.length} photos, sitemap, robots and social card.`);
