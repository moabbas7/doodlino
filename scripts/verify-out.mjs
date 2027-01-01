// Checks the built site in ./out: every component has its own page, the 404 page and .nojekyll exist,
// nothing from ./source leaked in, and the size is under the limit. Prints the final size.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const items = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/generated/components.json"), "utf8"));
const cats = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/generated/categories.json"), "utf8"));
const problems = [];
const need = (p) => { if (!fs.existsSync(path.join(OUT, p))) problems.push("missing " + p); };

["index.html", "404.html", ".nojekyll", "sitemap.xml", "robots.txt", "components/index.html", "new/index.html", "categories/index.html", "saved/index.html", "guide/index.html", "about/index.html", "favicon.svg", "brand/share.png", "previews/_vendor.js"].forEach(need);
for (const i of items) { need(`components/${i.slug}/index.html`); need(`previews/${i.slug}/index.html`); need(`stills/${i.slug}.webp`); need(`og/${i.slug}.jpg`); need(`data/c/${i.slug}.json`); }
for (const c of cats) need(`categories/${c.slug}/index.html`);

let bytes = 0, files = 0;
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { files++; bytes += fs.statSync(p).size; if (/^about\.json$|^prompt\.md$|^extract\.mjs$|^PROMPT\.md$|^\.env/.test(e.name)) problems.push("should not be public: " + path.relative(OUT, p)); } } };
walk(OUT);
const mb = bytes / 1024 / 1024;
if (mb > 700) problems.push(`site is ${mb.toFixed(0)} MB, over the 700 MB limit`);
const sm = fs.existsSync(path.join(OUT, "sitemap.xml")) ? fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8") : "";
for (const i of items) if (!sm.includes(`/components/${i.slug}/<`)) { problems.push("sitemap misses " + i.slug); break; }

console.log(`Built site: ${items.length} component pages, ${cats.length} category pages, ${files} files, ${mb.toFixed(1)} MB.`);
if (problems.length) { console.log(`Problems (${problems.length}):\n  ` + problems.slice(0, 30).join("\n  ")); process.exit(1); }
console.log("All checks passed.");
