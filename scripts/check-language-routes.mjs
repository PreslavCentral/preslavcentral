import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const codes = Object.keys(JSON.parse(readFileSync("app/i18n/languages.json", "utf8")));
assert.deepEqual(codes.slice(0, 2), ["en", "bg"]);
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const home = readFileSync("out/index.html", "utf8");
const detector = home.match(/<script id="choose-language">([\s\S]+?)<\/script>/)?.[1];
assert.ok(detector, "Missing language detection on the landing page");

function visit(languages, language) {
  let target;
  const location = { search: "?ref=test", hash: "#tour", replace: url => { target = url; } };
  runInNewContext(detector, { navigator: { languages, language }, location });
  return target;
}

// A private-use tag keeps this fallback test independent of future translations.
const unsupported = "x-test";
assert.equal(visit([unsupported, "bg-BG", "en-GB"]), base + "/bg/?ref=test#tour");
assert.equal(visit(["en-US", "bg"]), undefined);
assert.equal(visit([unsupported]), undefined);
assert.equal(visit([], "bg-BG"), base + "/bg/?ref=test#tour");
assert.equal(visit([]), undefined);
for (const code of codes) {
  const path = `${base}/${code}/`;
  const destination = code === "en" ? undefined : path + "?ref=test#tour";
  assert.equal(visit([code]), destination);
  assert.equal(visit([unsupported, code, "en"]), destination);
  const regional = new Intl.Locale(code).maximize().toString();
  assert.equal(visit([unsupported, regional, "en"]), destination);
  const html = readFileSync(`out/${code}/index.html`, "utf8");
  assert.ok(html.includes(`<html lang="${code}">`), path);
  assert.ok(!html.includes('id="choose-language"'), `Explicit URL must keep ${code}`);
  assert.ok(html.includes(`src="${base}/photos/`), `Photo paths on ${path}`);
  const menu = html.match(/<div [^>]*id="language-list"[^>]*>([\s\S]*?)<\/div>/)?.[1] || "";
  assert.deepEqual([...menu.matchAll(/href="([^"]+)"/g)].map(m => m[1]), codes.map(c => `${base}/${c}/`));
}
console.log("Verified static language pages, dropdown order and browser preference matching.");
