// npm run publish:site
// Builds the site and puts it live on Cloudflare Pages (project name in site.json, "pages").
// Stops before uploading if a free limit would be broken or something private is in the built site.
//   --dry-run   build and check only, upload nothing
//   --no-build  use the ./out that is already there
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { SITE_URL, BASE_PATH } from "../site.config.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, "site.json"), "utf8")).pages;
const DRY = process.argv.includes("--dry-run");
const MAX_FILE = 25 * 1024 * 1024, MAX_FILES = 20000;
// Words that must never be on the live site. The list is kept in the private folder, so it is not published either.
const BANNED = JSON.parse(fs.readFileSync(path.join(ROOT, "private/banned.json"), "utf8")).map((w) => new RegExp(w, "i"));
const PRIVATE_FILES = /^(PROMPT|PROGRESS|IMPORT_REPORT|FINDER_TEST)\.md$|^extract\.mjs$|^\.env|^held\.json$/;
const run = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, stdio: "inherit" });
const fail = (m) => { console.log("\nStopped: " + m); process.exit(1); };

if (!PROJECT) fail('site.json has no "pages" project name.');
if (BASE_PATH) fail(`the address ${SITE_URL} is not at the root. Cloudflare Pages serves the site from "/".`);

if (!process.argv.includes("--no-build")) run("npm", ["run", "build"]);
run("node", ["scripts/verify-out.mjs"]);

const held = (() => { try { const h = JSON.parse(fs.readFileSync(path.join(ROOT, "private/held.json"), "utf8")); return h.include ? [] : h.slugs; } catch { return []; } })();
const problems = [];
let files = 0, bytes = 0, biggest = ["", 0];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name), rel = path.relative(OUT, p);
    if (e.isDirectory()) { if (held.includes(e.name)) problems.push(`${rel}: a left-out component`); walk(p); continue; }
    const size = fs.statSync(p).size;
    files++; bytes += size;
    if (size > biggest[1]) biggest = [rel, size];
    if (size > MAX_FILE) problems.push(`${rel}: ${(size / 1048576).toFixed(1)} MiB, over the 25 MiB limit`);
    if (PRIVATE_FILES.test(e.name)) problems.push(`${rel}: a private file`);
    for (const r of BANNED) if (r.test(rel)) problems.push(`${rel}: file name contains "${r.source}"`);
    if (/\.(webp|jpe?g|png|ico|woff2?|onnx|wasm|mp4|webm|gif)$/i.test(e.name)) continue;
    const text = fs.readFileSync(p, "utf8");
    for (const r of BANNED) if (r.test(text)) problems.push(`${rel}: contains "${r.source}"`);
  }
};
walk(OUT);
if (files > MAX_FILES) problems.push(`${files} files, over the 20,000 file limit`);
console.log(`Free limits: ${files} of 20,000 files. Biggest file ${(biggest[1] / 1048576).toFixed(1)} of 25 MiB (${biggest[0]}). Total ${(bytes / 1048576).toFixed(0)} MB.`);
if (problems.length) { console.log("Problems:\n  " + [...new Set(problems)].slice(0, 40).join("\n  ")); fail("fix the problems above first."); }
console.log("Nothing private and no banned words in the built site.");
if (DRY) { console.log("Dry run: nothing was uploaded."); process.exit(0); }

run("npx", ["--yes", "wrangler@4", "pages", "deploy", "out", "--project-name", PROJECT, "--branch", "main", "--commit-dirty=true"]);
console.log(`\nLive at ${SITE_URL}/`);
