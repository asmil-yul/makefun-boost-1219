// Entry checker for Boost X round boost-x-daily-20261219-2000.
// The round closes 21 Dec 2026 03:00 WIB. POSTS.json beside this file
// lists the four public quote posts; this script validates them.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const listPath = join(here, "POSTS.json");
if (!existsSync(listPath)) throw new Error("POSTS.json missing beside main.ts");

const data = JSON.parse(readFileSync(listPath, "utf8"));
if (!Array.isArray(data.posts)) throw new Error("posts must be an array");
if (data.posts.length < 1 || data.posts.length > 4)
  throw new Error("expected 1-4 posts, got " + data.posts.length);

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const seen = new Set();
const handles = new Set();
const ids = [];
for (const link of data.posts) {
  const m = typeof link === "string" && pattern.exec(link);
  if (!m) throw new Error("bad status link: " + link);
  if (seen.has(link)) throw new Error("duplicate: " + link);
  seen.add(link);
  handles.add(m[1]);
  ids.push(m[2]);
  console.log("ok " + link);
}
if (handles.size !== 1) throw new Error("posts must share one account");

const out = process.env.MAKEFUN_OUTPUT_DIR;
if (out) {
  mkdirSync(out, { recursive: true });
  copyFileSync(listPath, join(out, "POSTS.json"));
}
console.log(seen.size + " unique posts from @" + [...handles][0] + ": " + ids.join(", "));
console.log("all entry list checks passed for boost-x-daily-20261219-2000");
