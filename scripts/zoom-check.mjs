// After a build: every zoomed category card. Measures how much of the card the component fills in the loop (light and dark),
// that nothing is cut off, that the video is under 300 KB and still moves, and that the page uses the matching stills.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { measureBox, movement } from "./record-loops.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cats = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/generated/categories.json"), "utf8"));
const book = JSON.parse(fs.readFileSync(path.join(ROOT, "content/loops.json"), "utf8"));
const html = fs.readFileSync(path.join(ROOT, "out/categories/index.html"), "utf8");
let bad = 0; const rows = [];
for (const c of cats.filter((c) => c.zoom)) {
  const notes = [];
  for (const t of ["", "-dark"]) {
    const f = path.join(ROOT, "out/loops", c.slug + t);
    const b = await measureBox(f + ".webm"), fill = b ? Math.max(b.w, b.h) : 0;
    if (!b || !b.flat || b.edge) notes.push((t ? "dark" : "light") + " cut off or not measurable");
    else if (fill < 0.7 || fill > 0.9) notes.push(`${t ? "dark" : "light"} fills ${Math.round(fill * 100)}%`);
    if ((await movement(f + ".webm")) < 1) notes.push((t ? "dark" : "light") + " does not move");
    for (const e of [".webm", ".mp4"]) if (fs.statSync(f + e).size > 300 * 1024) notes.push(c.slug + t + e + " over 300 KB");
    if (!fs.existsSync(f + ".webp") || !html.includes(`/loops/${c.slug}${t}.webp`)) notes.push((t ? "dark" : "light") + " still missing");
    rows.push(`${c.slug}${t}: ${Math.round((b?.w || 0) * 100)}% wide x ${Math.round((b?.h || 0) * 100)}% tall`);
  }
  if (notes.length) { bad++; console.log("FAIL " + c.slug + ": " + notes.join("; ")); }
}
const n = cats.filter((c) => c.zoom).length;
console.log(rows.join("\n"));
console.log(`${bad ? "FAIL" : "PASS"} ${n - bad} of ${n} zoomed categories fill 70% to 90% of the card in light and dark, uncut, moving, under 300 KB, with matching stills.`);
console.log("Other cards use their old still: " + (cats.filter((c) => !c.zoom).every((c) => !html.includes(`/loops/${c.slug}.webp`)) ? "yes" : "NO"));
process.exit(bad ? 1 : 0);
