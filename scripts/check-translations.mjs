import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const file = code => `app/i18n/${code}.json`;
const read = code => JSON.parse(readFileSync(file(code), "utf8"));
const languages = Object.keys(read("languages"));

function messages(object, prefix = "", result = new Map()) {
  for (const [key, value] of Object.entries(object)) {
    const path = prefix + key;
    if (typeof value === "string" && value.trim()) result.set(path, value);
    else if (value && typeof value === "object" && !Array.isArray(value)) messages(value, path + ".", result);
    else throw new Error(`Expected non-empty text at ${path}`);
  }
  return result;
}

// Locally compare pending edits to HEAD. On Pages, compare all commits in
// the push. Exports built without a Git checkout still get structural checks.
function previous(code) {
  const base = process.env.TRANSLATION_BASE || "HEAD";
  if (base !== "HEAD" && !/^[a-f0-9]{40}$/.test(base)) throw new Error("Invalid translation base");
  try {
    const json = execFileSync("git", ["show", `${base}:${file(code)}`], { encoding: "utf8", stdio: "pipe" });
    return messages(JSON.parse(json));
  } catch (error) {
    if (error.status === 128 || error.code === "ENOENT") return new Map();
    throw error;
  }
}

const markers = text => (text.match(/\{\w+\}|\*/g) || []).sort().join(" ");
const english = messages(read("en"));
const original = previous("en");
const problems = [];
for (const code of languages.slice(1)) {
  const current = messages(read(code));
  const before = previous(code);
  for (const [key, source] of english) {
    const text = current.get(key);
    if (!text) problems.push(`${code}: missing ${key}`);
    else if (markers(text) !== markers(source)) problems.push(`${code}: incorrect placeholders in ${key}`);
    else if (original.has(key) && original.get(key) !== source && before.get(key) === text) {
      problems.push(`${code}: update ${key} to match the new English text`);
    }
  }
  for (const key of current.keys()) {
    if (!english.has(key)) problems.push(`${code}: unexpected ${key}`);
  }
}
if (problems.length) throw new Error(problems.join("\n"));
console.log(`Checked ${english.size} messages in ${languages.length} languages.`);
