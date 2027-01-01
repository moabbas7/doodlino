// The old address forwards to the new one. This writes a tiny site of forwarding pages into ./forward:
// one for every page in the sitemap, plus a catch-all 404 page for anything else (it keeps the path, the query and the # part).
// GitHub Pages publishes ./forward (see .github/workflows/pages.yml). The real site is published with: npm run publish:site
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL } from "../site.config.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "forward");
const OLD_BASE = "/doodlino"; // the folder the old site lived under
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const page = (to, script) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Doodlino has moved</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${esc(to)}">
<meta http-equiv="refresh" content="0; url=${esc(to)}">
<script>${script}</script></head>
<body><p>Doodlino has moved to <a href="${esc(to)}">${esc(to)}</a>.</p></body></html>
`;

const sitemap = fs.readFileSync(path.join(ROOT, "public/sitemap.xml"), "utf8");
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
for (const extra of ["/", "/saved/"]) if (!paths.includes(extra)) paths.push(extra);

fs.rmSync(OUT, { recursive: true, force: true });
for (const p of paths) {
  const to = SITE_URL + p;
  const file = path.join(OUT, p, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, page(to, `location.replace(${JSON.stringify(to)}+location.search+location.hash)`));
}
// Anything else (pictures, previews, mistyped addresses): same path on the new address.
fs.writeFileSync(path.join(OUT, "404.html"), page(SITE_URL + "/", `var p=location.pathname;if(p.indexOf(${JSON.stringify(OLD_BASE)})===0)p=p.slice(${OLD_BASE.length})||"/";location.replace(${JSON.stringify(SITE_URL)}+p+location.search+location.hash)`));
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
fs.writeFileSync(path.join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");
console.log(`Forwarding pages: ${paths.length} plus a catch-all, all pointing at ${SITE_URL}`);
