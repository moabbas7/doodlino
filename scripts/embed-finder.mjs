// Run by the import (and by hand: node scripts/embed-finder.mjs). The only finder step that needs the internet, and only the first time.
//   1. Puts the small free model and the runtime it needs into public/model/, so the live site never calls another server.
//   2. Works out one vector per component with that same model and keeps them in content/finder/embeddings.json.
// Safe to run again: files already there are kept, and only components whose text changed are recomputed.
//   --force   recompute every vector
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MODEL, tagAll, embedText, textHash } from "./build-finder.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MODEL_DIR = path.join(ROOT, "public/model");
const EMBED_FILE = path.join(ROOT, "content/finder/embeddings.json");
const ORT_DIST = path.join(ROOT, "node_modules/onnxruntime-web/dist");
// The plain WebAssembly build: works in every browser without special server headers, and is the smallest.
const ORT_FILES = ["ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"];
const FORCE = process.argv.includes("--force");

async function fetchModelFiles() {
  for (const file of MODEL.files) {
    const dest = path.join(MODEL_DIR, MODEL.id, file);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 0) continue;
    const url = `https://huggingface.co/${MODEL.repo}/resolve/main/${file}`;
    process.stdout.write(`Model: downloading ${file} ... `);
    const res = await fetch(url, { headers: { "User-Agent": "model-fetch" } });
    if (!res.ok) throw new Error(`could not download ${url} (${res.status})`);
    const body = Buffer.from(await res.arrayBuffer());
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest + ".part", body); fs.renameSync(dest + ".part", dest);
    console.log(`${(body.length / 1048576).toFixed(1)} MB`);
  }
}

function copyRuntime() {
  fs.mkdirSync(path.join(MODEL_DIR, "ort"), { recursive: true });
  for (const f of ORT_FILES) {
    const from = path.join(ORT_DIST, f), to = path.join(MODEL_DIR, "ort", f);
    if (!fs.existsSync(from)) throw new Error(`missing ${from} (is onnxruntime-web installed?)`);
    if (!fs.existsSync(to) || fs.statSync(to).size !== fs.statSync(from).size) fs.copyFileSync(from, to);
  }
  const version = JSON.parse(fs.readFileSync(path.join(ROOT, "node_modules/onnxruntime-web/package.json"), "utf8")).version;
  fs.writeFileSync(path.join(MODEL_DIR, "README.txt"), `The chat finder's model, served from this site so it never calls another server.\n\n${MODEL.id}/   ${MODEL.repo} (Apache-2.0), 8-bit ONNX build\nort/                 onnxruntime-web ${version} WebAssembly runtime (MIT)\n\nRefresh with: node scripts/embed-finder.mjs\n`);
}

const dirSize = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? dirSize(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);

/** Loads the same model in Node, from the same files the browser gets. Returns text[] -> Float32Array[] (unit length). */
export async function loadEmbedder() {
  const { env, pipeline } = await import("@huggingface/transformers");
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = MODEL_DIR + path.sep;
  const extract = await pipeline("feature-extraction", MODEL.id, { dtype: MODEL.dtype });
  return async (texts) => {
    const out = await extract(texts, { pooling: "mean", normalize: true });
    const dim = out.dims[1];
    return texts.map((_, i) => Float32Array.from(out.data.subarray(i * dim, (i + 1) * dim)));
  };
}

/** 384 floats become 384 small whole numbers (-127..127). Direction is all that matters for matching, so this loses almost nothing. */
export function pack(vec) {
  let max = 0;
  for (const v of vec) max = Math.max(max, Math.abs(v));
  const q = new Int8Array(vec.length);
  for (let i = 0; i < vec.length; i++) q[i] = Math.round((vec[i] / (max || 1)) * 127);
  return Buffer.from(q.buffer).toString("base64");
}

export async function embedFinder({ quiet = false } = {}) {
  await fetchModelFiles();
  copyRuntime();
  const { items } = await tagAll({ quiet: true });
  let old = { model: "", items: {} };
  try { old = JSON.parse(fs.readFileSync(EMBED_FILE, "utf8")); } catch {}
  const keep = old.model === MODEL.id && !FORCE ? old.items : {};
  const todo = items.map((it) => ({ slug: it.slug, text: embedText(it) })).filter((t) => keep[t.slug]?.h !== textHash(t.text));
  const next = {};
  for (const it of items) if (keep[it.slug]) next[it.slug] = keep[it.slug];
  if (todo.length) {
    const embed = await loadEmbedder();
    for (let i = 0; i < todo.length; i += 16) {
      const batch = todo.slice(i, i + 16);
      const vecs = await embed(batch.map((b) => b.text));
      batch.forEach((b, j) => { next[b.slug] = { h: textHash(b.text), v: pack(vecs[j]) }; });
    }
  }
  const sorted = Object.fromEntries(Object.keys(next).sort().map((k) => [k, next[k]]));
  const text = `{"model":${JSON.stringify(MODEL.id)},"dim":${MODEL.dim},"items":{\n${Object.entries(sorted).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(",\n")}\n}}\n`;
  fs.mkdirSync(path.dirname(EMBED_FILE), { recursive: true });
  if (!fs.existsSync(EMBED_FILE) || fs.readFileSync(EMBED_FILE, "utf8") !== text) fs.writeFileSync(EMBED_FILE, text);
  const mb = dirSize(MODEL_DIR) / 1048576;
  if (!quiet) console.log(`Finder model: ${todo.length} vectors computed, ${items.length - todo.length} kept. public/model is ${mb.toFixed(1)} MB.`);
  return { computed: todo.length, kept: items.length - todo.length, modelMB: mb };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await embedFinder();
