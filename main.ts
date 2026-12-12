import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8"));

if (!Array.isArray(data.posts)) {
  throw new Error("POSTS.json must hold a posts list");
}

const posts: unknown[] = data.posts;

if (posts.length < 1 || posts.length > 4) {
  throw new Error(`The entry names ${posts.length} posts; 1 to 4 are allowed`);
}

const shape = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const seen = new Set<string>();
let account = "";

for (const post of posts) {
  const match = typeof post === "string" ? shape.exec(post) : null;
  if (!match) {
    throw new Error(`Not an X post address: ${String(post)}`);
  }
  if (seen.has(post as string)) {
    throw new Error(`The same post is named twice: ${post}`);
  }
  seen.add(post as string);
  if (account === "") {
    account = match[1];
  } else if (account !== match[1]) {
    throw new Error("Posts must all come from one X account");
  }
}

console.log(`Boost X entry by @${account}`);
console.log(`Posts named: ${posts.length}`);
for (const [index, post] of posts.entries()) {
  const id = (post as string).split("/").at(-1);
  console.log(`${index + 1}. ${post} (id ${id})`);
}
console.log("Every named post address is well formed.");
