// Runs before every build and dev start, after build-data.mjs. No network, no model, a few seconds.
// Gives every visible component plain tags and writes what the chat finder loads in the browser:
//   public/data/finder.json        tags (look, colours, mood, use, page type, everyday words), a search index, embeddings if we have them
//   public/data/finder-worker.js   the small worker that runs the free model in the browser (bundled here, so the site bundler never touches it)
//   content/finder/looks.json      what was measured in each still picture, cached by file hash so re-runs are fast and repeatable
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { loadAll } from "./build-data.mjs";
import { USES, PAGES, MOODS, SECTIONS, STOP, COLOURS } from "../src/lib/finder/lexicon.mjs";
import { words, stem } from "../src/lib/finder/words.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content/components");
const STILLS = path.join(ROOT, "public/stills");
const LOOKS_FILE = path.join(ROOT, "content/finder/looks.json");
const EMBED_FILE = path.join(ROOT, "content/finder/embeddings.json");
const OUT = path.join(ROOT, "public/data/finder.json");

export const MODEL = { id: "all-MiniLM-L6-v2", repo: "Xenova/all-MiniLM-L6-v2", dtype: "q8", dim: 384, files: ["config.json", "tokenizer.json", "tokenizer_config.json", "onnx/model_quantized.onnx"] };

const readJson = (file, fallback) => { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; } };
const sha = (buf) => crypto.createHash("sha1").update(buf).digest("hex").slice(0, 12);
const r1 = (n) => Math.round(n * 10) / 10;
/** The description without the sentence every component ends with. */
export const plainDescription = (d) => String(d || "").replace(/\s*Free React[^.]*\.?\s*$/i, "").replace(/\s*Plug in any AI API\.?\s*$/i, "").trim();

// ---------- Looks: measured from the still picture ----------

const HUES = [["red", 345, 15], ["orange", 15, 45], ["yellow", 45, 70], ["green", 70, 165], ["teal", 165, 200], ["blue", 200, 255], ["purple", 255, 290], ["pink", 290, 345]];
const hueName = (h) => (HUES.find(([, a, b]) => (a < b ? h >= a && h < b : h >= a || h < b)) || HUES[0])[0];

/** [brightness 0-100, coloured pixels % of the picture, average colour strength 0-100, empty space %, busyness 0-100, coloured pixels % of the component itself] and the colours seen. */
async function measure(sharp, file) {
  const W = 96, H = 60;
  const { data } = await sharp(file).resize(W, H, { fit: "fill" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = W * H, bins = new Map(), hues = {};
  let lum = 0, coloured = 0, chroma = 0, edges = 0;
  const L = new Float32Array(n), isColoured = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn;
    L[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b; lum += L[i]; chroma += c;
    if (c > 48 && mx > 50) {
      coloured++; isColoured[i] = 1;
      let h = mx === r ? ((g - b) / c) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4;
      h = (h * 60 + 360) % 360;
      const name = hueName(h); hues[name] = (hues[name] || 0) + 1;
    }
    const key = (r >> 4 << 8) | (g >> 4 << 4) | (b >> 4);
    bins.set(key, (bins.get(key) || 0) + 1);
  }
  for (let y = 0; y < H; y++) for (let x = 1; x < W; x++) edges += Math.abs(L[y * W + x] - L[y * W + x - 1]);
  const [bg] = [...bins.entries()].sort((a, b) => b[1] - a[1])[0];
  const br = (bg >> 8 & 15) * 17, bgG = (bg >> 4 & 15) * 17, bb = (bg & 15) * 17;
  let space = 0, colouredFront = 0;
  for (let i = 0; i < n; i++) { if (Math.abs(data[i * 3] - br) + Math.abs(data[i * 3 + 1] - bgG) + Math.abs(data[i * 3 + 2] - bb) < 60) space++; else if (isColoured[i]) colouredFront++; }
  // A small component on a big empty stage: how colourful is the component itself?
  const front = n - space, own = front / n >= 0.008 ? colouredFront / front * 100 : coloured / n * 100;
  const h = {};
  for (const [name, count] of Object.entries(hues)) if (count / n >= 0.012 && count / coloured >= 0.18) h[name] = r1(count / n * 100);
  return { m: [r1(lum / n / 2.55), r1(coloured / n * 100), r1(chroma / n / 2.55), r1(space / n * 100), r1(Math.min(100, edges / (H * (W - 1)) / 0.4)), r1(Math.max(own, coloured / n * 100))], h };
}

const TW_HUE = { red: "red", rose: "pink", pink: "pink", fuchsia: "pink", purple: "purple", violet: "purple", indigo: "purple", blue: "blue", sky: "blue", cyan: "teal", teal: "teal", emerald: "green", green: "green", lime: "green", yellow: "yellow", amber: "orange", orange: "orange" };
/** No picture yet: a rough guess from the Tailwind classes in the code. Marked as a guess, replaced once the picture exists. */
function guessFromCode(code) {
  const hues = {}; let colour = 0;
  for (const m of code.matchAll(/\b(?:bg|text|from|via|to|border|ring|fill|stroke|shadow)-(red|rose|pink|fuchsia|purple|violet|indigo|blue|sky|cyan|teal|emerald|green|lime|yellow|amber|orange)-\d{2,3}\b/g)) { colour++; hues[TW_HUE[m[1]]] = (hues[TW_HUE[m[1]]] || 0) + 1; }
  colour += (code.match(/#[0-9a-f]{6}\b/gi) || []).filter((x) => { const v = parseInt(x.slice(1), 16), r = v >> 16, g = v >> 8 & 255, b = v & 255; return Math.max(r, g, b) - Math.min(r, g, b) > 60; }).length;
  const dark = (code.match(/\bbg-(?:black|(?:neutral|zinc|slate|gray|stone)-9\d0)\b|bg-\[#[01][0-9a-f]{5}\]/g) || []).length;
  const top = Object.entries(hues).sort((a, b) => b[1] - a[1]).slice(0, 2);
  const cs = Math.min(40, colour * 1.2);
  return { light: { m: [dark >= 3 ? 22 : 88, r1(cs), r1(cs / 2), 60, 30, r1(cs)], h: Object.fromEntries(top.map(([k]) => [k, r1(cs / 2)])) }, dark: { m: [14, r1(cs), r1(cs / 2), 60, 30, r1(cs)], h: {} } };
}

/** Plain look words from the numbers. Kept in step with the scoring in src/lib/finder/engine.ts. */
export function lookWords(m, hues) {
  const [b, cs, , sp, ed, own] = m, out = [];
  if (b < 38) out.push("dark"); else if (b > 72) out.push("light");
  if (cs < 2 && own < 12) out.push("black and white"); else if (cs > 16 || own > 45) out.push("colourful"); else out.push("a touch of colour");
  if (sp > 88 && ed < 6 && cs < 4) out.push("minimal"); else if (ed > 25) out.push("busy");
  return { look: out, colours: Object.entries(hues).sort((a, b) => b[1] - a[1]).map(([k]) => k) };
}

async function readLooks(visible, quiet) {
  const cache = readJson(LOOKS_FILE, {});
  const next = {}; let sharp = null, measured = 0, guessed = 0;
  for (const meta of visible) {
    const entry = {};
    for (const [key, suffix] of [["light", ""], ["dark", "-dark"]]) {
      const file = path.join(STILLS, `${meta.slug}${suffix}.webp`);
      try {
        const hash = sha(fs.readFileSync(file));
        const old = cache[meta.slug]?.[key];
        if (old && old.hash === hash && old.m?.length === 6) { entry[key] = old; continue; }
        sharp ||= (await import("sharp")).default;
        entry[key] = { hash, ...(await measure(sharp, file)) }; measured++;
      } catch { /* no picture yet, or one that cannot be read: handled below */ }
    }
    if (entry.light || entry.dark) next[meta.slug] = entry; else guessed++;
  }
  const sorted = Object.fromEntries(Object.keys(next).sort().map((k) => [k, next[k]]));
  const text = JSON.stringify(sorted, null, 0).replace(/\},"/g, '},\n"') + "\n";
  if (text !== (fs.existsSync(LOOKS_FILE) ? fs.readFileSync(LOOKS_FILE, "utf8") : "")) { fs.mkdirSync(path.dirname(LOOKS_FILE), { recursive: true }); fs.writeFileSync(LOOKS_FILE, text); }
  if (!quiet && measured) console.log(`Finder: measured ${measured} pictures.`);
  return { looks: sorted, guessed };
}

// ---------- Use, page type, mood: from the category, tags and description ----------

function strengths(entries, meta, bag) {
  const out = {};
  for (const e of entries) {
    let s = 0;
    if (e.cats?.includes(meta.category)) s = 3;
    else if (e.cats2?.includes(meta.category) || e.tags?.some((t) => meta.tags.includes(t))) s = 2;
    else if (e.words?.some((w) => bag.has(stem(w)))) s = 1;
    if (s) out[e.id] = s;
  }
  return out;
}

/** Every visible component with its plain tags. Pure: the same content always gives the same tags. */
export async function tagAll({ quiet = false } = {}) {
  const { visible } = loadAll();
  const { looks, guessed } = await readLooks(visible, quiet);
  const items = visible.map((meta) => {
    const desc = plainDescription(meta.description);
    const bag = new Set(words(`${meta.name} ${desc}`));
    const use = strengths(USES, meta, bag), page = strengths(PAGES, meta, bag), mood = strengths(MOODS, meta, bag);
    let seen = looks[meta.slug], est = false;
    if (!seen) {
      est = true;
      const dir = path.join(CONTENT, meta.slug);
      const code = [...meta.files.map((f) => path.join(dir, "files", f.path)), path.join(dir, "demo.tsx")].map((f) => { try { return fs.readFileSync(f, "utf8"); } catch { return ""; } }).join("\n");
      seen = guessFromCode(code);
    }
    const light = seen.light || seen.dark, dark = seen.dark || seen.light;
    const { look, colours } = lookWords(light.m, light.h || {});
    // What the words say about the look, for small components whose picture is mostly empty stage.
    const said = `${meta.name} ${desc}`.toLowerCase();
    if (meta.tags.some((t) => ["rainbow", "gradient", "aurora", "holographic", "colour", "color", "confetti", "plasma"].includes(t)) || /\b(rainbow|colourful|colour-tinted|coloured light|iridescent)\b/.test(said)) mood.colourtag = 1;
    if (!meta.tags.some((t) => ["theme", "dark-mode", "theme-toggle", "next-themes"].includes(t)) && !/light (and|or|\/) dark|dark mode|light\/dark|day\/night/.test(said) && (meta.tags.includes("dark") || /\b(dark|midnight)\b/.test(said) || /night|noir|black/i.test(meta.name))) mood.darktag = 1;
    if (!mood.playful && !mood.retro && light.m[1] < 10 && ["Dashboards", "Tables", "Forms", "Inputs", "Sign In", "Pricing", "Charts", "Contact", "FAQs", "Footers", "Navigation", "Sidebars"].includes(meta.category)) mood.serious = 1;
    // A colour named in the words counts too ("forest-green", "violet"), even where the picture is unsure.
    const hues = { ...(light.h || {}) };
    for (const c of COLOURS) if (!hues[c.id] && c.say.some((w) => bag.has(stem(w)))) { hues[c.id] = 3; if (!colours.includes(c.id)) colours.push(c.id); }
    const strong = USES.filter((u) => use[u.id] >= 2).sort((a, b) => use[b.id] - use[a.id]);
    const syn = [...new Set(strong.flatMap((u) => u.say.slice(0, use[u.id] === 3 ? 14 : 6)))];
    const section = SECTIONS.find((s) => s.cats.includes(meta.category))?.id;
    return { slug: meta.slug, name: meta.name, description: desc, category: meta.category, tags: meta.tags, use, page, mood, look, colours, syn, section, light: light.m, dark: dark.m, hues, est };
  });
  return { items, guessed };
}

/** The sentence the model reads for one component. Only things that do not change when pictures are retaken. */
export function embedText(it) {
  const names = (map, list) => list.filter((e) => map[e.id]).sort((a, b) => map[b.id] - map[a.id]).map((e) => e.label);
  const parts = [`${it.name}. ${it.description}`, `Category: ${it.category}.`, `Tags: ${it.tags.join(", ")}.`];
  const uses = names(it.use, USES).slice(0, 4), pages = names(it.page, PAGES), moods = names(it.mood, MOODS.filter((m) => m.id !== "serious")); // "serious" leans on the picture, so it stays out
  if (uses.length) parts.push(`Good for ${uses.join(", ")}.`);
  if (pages.length) parts.push(`Fits ${pages.join(", ")}.`);
  if (moods.length) parts.push(`Feels ${moods.join(", ")}.`);
  return parts.join(" ");
}
export const textHash = (text) => sha(Buffer.from(MODEL.id + "\n" + text));

// ---------- The search index ----------

function buildIndex(items) {
  const vocab = new Map(); // stem -> [id, how many components use it]
  const rows = items.map((it) => {
    const weights = new Map();
    const add = (text, w) => { for (const t of words(text)) if (t.length > 1 && !STOP.has(t)) weights.set(t, Math.max(weights.get(t) || 0, w)); };
    add(it.description, 1); add(it.syn.join(" "), 2); add(it.category, 3); add(it.tags.join(" "), 3); add(it.name, 4);
    for (const t of weights.keys()) { const v = vocab.get(t) || [0, 0]; v[1]++; vocab.set(t, v); }
    return weights;
  });
  const list = [...vocab.keys()].sort();
  list.forEach((t, i) => { vocab.get(t)[0] = i; });
  return { vocab: list, df: list.map((t) => vocab.get(t)[1]), rows: rows.map((w) => [...w.entries()].map(([t, weight]) => [vocab.get(t)[0], weight]).sort((a, b) => a[0] - b[0]).flat()) };
}

async function buildWorker(quiet) {
  const out = path.join(ROOT, "public/data/finder-worker.js");
  try {
    const esbuild = await import("esbuild");
    await esbuild.build({ entryPoints: [path.join(ROOT, "src/lib/finder/worker.ts")], outfile: out, bundle: true, format: "esm", platform: "browser", target: "es2022", minify: true, legalComments: "none", logLevel: "silent", define: { "process.env.NODE_ENV": '"production"' },
      // The WebAssembly-only runtime (no WebGPU), with its .wasm kept as a separate file in public/model/ort/.
      alias: { "onnxruntime-web/webgpu": "onnxruntime-web/wasm" }, conditions: ["onnxruntime-web-use-extern-wasm"] });
  } catch (e) {
    // Without the worker the finder simply uses the tags. Never fail a build over it.
    fs.rmSync(out, { force: true });
    if (!quiet) console.warn("Finder: could not bundle the model worker, the finder will use tags only. " + String(e.message || e).split("\n")[0]);
  }
}

export async function buildFinder({ quiet = false } = {}) {
  const { items, guessed } = await tagAll({ quiet });
  const emb = readJson(EMBED_FILE, { model: "", items: {} });
  const haveModel = emb.model === MODEL.id && MODEL.files.every((f) => fs.existsSync(path.join(ROOT, "public/model", MODEL.id, f)));
  const index = buildIndex(items);
  let withVec = 0, stale = 0;
  const out = {
    v: 1,
    model: haveModel ? { id: MODEL.id, dtype: MODEL.dtype, dim: MODEL.dim } : null,
    vocab: index.vocab, df: index.df,
    items: items.map((it, i) => {
      const e = haveModel ? emb.items[it.slug] : null;
      if (e) { withVec++; if (e.h !== textHash(embedText(it))) stale++; }
      return { s: it.slug, n: it.name, d: it.description, c: it.category, t: it.tags, u: it.use, p: it.page, m: it.mood, lk: it.look, col: it.colours, hu: it.hues, sec: it.section, x: it.light, y: it.dark, est: it.est ? 1 : undefined, w: index.rows[i], e: e ? e.v : undefined };
    }),
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out));
  await buildWorker(quiet);
  if (!quiet) console.log(`Finder: ${items.length} components tagged, ${withVec} with model vectors${stale ? ` (${stale} from an older description, run "node scripts/embed-finder.mjs")` : ""}${guessed ? `, ${guessed} looks guessed from code (no picture yet)` : ""}. ${Math.round(fs.statSync(OUT).size / 1024)} KB.`);
  return { components: items.length, withVec, stale, guessed };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await buildFinder();
