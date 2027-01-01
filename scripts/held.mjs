// Components that are kept out of the site live in private/held/ (a folder that is never published).
// The one setting is "include" in private/held.json. This runs before every build and moves files to match it.
// Without a private/ folder it does nothing.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SETTING = path.join(ROOT, "private/held.json");
const HELD = path.join(ROOT, "private/held");
const CONTENT = path.join(ROOT, "content/components");
const STATUS = path.join(ROOT, "content/status.json");
const readJson = (f, d) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : d);
const writeJson = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 1) + "\n");
const move = (from, to) => { if (!fs.existsSync(from)) return false; fs.mkdirSync(path.dirname(to), { recursive: true }); fs.rmSync(to, { recursive: true, force: true }); fs.renameSync(from, to); return true; };
const pictures = (slug) => [[`public/stills/${slug}.webp`, "still.webp"], [`public/stills/${slug}-dark.webp`, "still-dark.webp"], [`public/og/${slug}.jpg`, "og.jpg"]];

/** include: true brings every held component back, false leaves them out, undefined follows the setting. Returns what moved. */
export function syncHeld(include) {
  if (!fs.existsSync(SETTING)) return { out: [], back: [] };
  const setting = readJson(SETTING, { include: false, slugs: [] });
  const want = include === undefined ? !!setting.include : include;
  const status = readJson(STATUS, {});
  const heldStatus = readJson(path.join(HELD, "status.json"), {});
  const out = [], back = [];
  for (const slug of setting.slugs) {
    const live = path.join(CONTENT, slug), kept = path.join(HELD, slug, "content");
    if (!want && fs.existsSync(live)) {
      move(live, kept);
      for (const [pub, name] of pictures(slug)) move(path.join(ROOT, pub), path.join(HELD, slug, name));
      if (status[slug]) { heldStatus[slug] = status[slug]; delete status[slug]; }
      out.push(slug);
    } else if (want && fs.existsSync(kept)) {
      move(kept, live);
      for (const [pub, name] of pictures(slug)) move(path.join(HELD, slug, name), path.join(ROOT, pub));
      if (heldStatus[slug]) { status[slug] = heldStatus[slug]; delete heldStatus[slug]; }
      back.push(slug);
    }
  }
  if (out.length || back.length) {
    writeJson(STATUS, Object.fromEntries(Object.entries(status).sort(([a], [b]) => a.localeCompare(b))));
    fs.mkdirSync(HELD, { recursive: true }); writeJson(path.join(HELD, "status.json"), heldStatus);
    // The chat finder's saved numbers follow the same list.
    for (const f of ["content/finder/embeddings.json", "content/finder/looks.json"]) {
      const file = path.join(ROOT, f); if (!fs.existsSync(file)) continue;
      const data = readJson(file, {}); const bag = data.items && !Array.isArray(data.items) ? data.items : data;
      let cut = false; for (const slug of out) if (bag[slug] !== undefined) { delete bag[slug]; cut = true; }
      if (cut) fs.writeFileSync(file, JSON.stringify(data) + "\n");
    }
    for (const slug of out) for (const d of ["public/previews/" + slug, "public/data/c/" + slug + ".json"]) fs.rmSync(path.join(ROOT, d), { recursive: true, force: true });
  }
  return { out, back };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = syncHeld();
  if (r.out.length) console.log(`Left out ${r.out.length} component(s): kept in private/held.`);
  if (r.back.length) {
    console.log(`Brought back ${r.back.length} component(s).`);
    try { const { embedFinder } = await import("./embed-finder.mjs"); await embedFinder({ quiet: true }); } catch {}
  }
}
