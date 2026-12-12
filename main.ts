import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const folder = path.dirname(fileURLToPath(import.meta.url));
const rawText = fs.readFileSync(path.join(folder, "POSTS.json"), "utf8");
const parsed: unknown = JSON.parse(rawText);

function fail(reason: string): never {
  throw new Error(`Boost X entry is not ready: ${reason}`);
}

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  fail("POSTS.json needs a posts field");
}

const entries = (parsed as { posts: unknown }).posts;
if (!Array.isArray(entries)) {
  fail("posts must be a list of addresses");
}
if (entries.length === 0 || entries.length > 4) {
  fail(`expected between one and four posts, found ${entries.length}`);
}

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)$/;
const handles = new Set<string>();
const addresses = new Set<string>();
const rows: string[] = [];

entries.forEach((entry, index) => {
  if (typeof entry !== "string") {
    fail(`entry ${index + 1} is not text`);
  }
  const found = pattern.exec(entry);
  if (found === null) {
    fail(`entry ${index + 1} is not an X status address: ${entry}`);
  }
  if (addresses.has(entry)) {
    fail(`the same address appears twice: ${entry}`);
  }
  addresses.add(entry);
  handles.add(found[1]);
  rows.push(`${index + 1}. @${found[1]} status ${found[2]} — ${entry}`);
});

if (handles.size !== 1) {
  fail(`posts come from ${handles.size} accounts instead of one`);
}

const [onlyHandle] = [...handles];
console.log(`Boost X posts by @${onlyHandle}: ${entries.length} of 4 planned`);
for (const row of rows) {
  console.log(row);
}
console.log("All addresses are unique, well formed, and from one account.");
console.log(`Hourly slots still to fill after this entry: ${4 - entries.length}`);
