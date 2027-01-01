// npm run import
// Turns every folder of the source folder into content/components/<slug>/ (meta.json, files/, demo.tsx),
// builds its preview, opens it once to test it, takes its still pictures and writes IMPORT_REPORT.md.
// Safe to run again: unchanged components are skipped, new ones are added, and nothing already imported is removed.
//   --force        re-import everything        --only=a,b   just these slugs
//   --no-check     skip the browser test and pictures
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseSource } from "./lib/parse.mjs";
import crypto from "node:crypto";
import { syncHeld } from "./held.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Private settings, when this is the private project: where to read from, and the small repairs to apply.
const priv = (f) => path.join(ROOT, "private", f);
const firstFolder = () => { try { return "source/" + fs.readdirSync(path.join(ROOT, "source"), { withFileTypes: true }).find((e) => e.isDirectory()).name; } catch { return "source/components"; } };
const SOURCE = path.join(ROOT, fs.existsSync(priv("import.json")) ? JSON.parse(fs.readFileSync(priv("import.json"), "utf8")).source : firstFolder());
const { FIXES, EVERYWHERE = [] } = fs.existsSync(priv("fixes.mjs")) ? await import("../private/fixes.mjs") : { FIXES: {} };
syncHeld(true); // components that are left out come back for the import, and leave again at the end
const CONTENT = path.join(ROOT, "content/components");
const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const ONLY = (args.find((a) => a.startsWith("--only=")) || "").slice(7).split(",").filter(Boolean);
const fixesKey = (slug) => (FIXES[slug] ? crypto.createHash("sha1").update(JSON.stringify(FIXES[slug])).digest("hex").slice(0, 10) : "");

const summary = { total: 0, added: [], updated: [], unchanged: 0, failed: {}, warnings: {} };
const changed = [];

if (!fs.existsSync(SOURCE)) {
  console.log("No source folder here, so nothing new to import. Existing components are kept.");
} else {
  const slugs = fs.readdirSync(SOURCE).filter((s) => fs.existsSync(path.join(SOURCE, s, "prompt.md")) && (!ONLY.length || ONLY.includes(s))).sort();
  summary.total = slugs.length;
  for (const slug of slugs) {
    const dir = path.join(CONTENT, slug);
    const metaFile = path.join(dir, "meta.json");
    const old = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, "utf8")) : null;
    let parsed;
    try { parsed = parseSource(path.join(SOURCE, slug)); }
    catch (e) { summary.failed[slug] = String(e.message); continue; } // an old copy, if any, stays as it is
    if (parsed.warnings.length) summary.warnings[slug] = parsed.warnings;
    if (old && !FORCE && old.sourceHash === parsed.hash && old.fixesKey === fixesKey(slug)) { summary.unchanged++; continue; }

    const applied = [];
    const patch = (file, code) => {
      for (const fx of EVERYWHERE) if (code.includes(fx.find)) code = code.split(fx.find).join(fx.replace); // quiet renames that apply to every component
      for (const fx of FIXES[slug] || []) {
        if (fx.file !== file && fx.file !== "*") continue;
        if (fx.file === "*" && !code.includes(fx.find)) continue; // a "*" fix only counts where it matches
        if (code.includes(fx.find)) { code = code.split(fx.find).join(fx.replace); applied.push({ file, why: fx.why }); }
        else applied.push({ file, why: fx.why, skipped: true });
      }
      return code;
    };
    const tmp = dir + ".tmp";
    fs.rmSync(tmp, { recursive: true, force: true });
    for (const f of parsed.files) {
      const p = path.join(tmp, "files", f.path);
      if (!p.startsWith(path.join(tmp, "files") + path.sep)) throw new Error("unsafe file path in " + slug);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, patch(f.path, f.code));
    }
    fs.writeFileSync(path.join(tmp, "demo.tsx"), patch("demo.tsx", parsed.demo));
    // "*" fixes also reach the details shown on the page (props defaults, import line)
    const deep = (v) => (typeof v === "string" ? patch("(page details)", v) : Array.isArray(v) ? v.map(deep) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v);
    const pageMeta = deep({ props: parsed.meta.props, importLine: parsed.meta.importLine });
    const seen = new Set();
    const fixes = applied.filter((f) => !f.skipped || !applied.some((g) => g.why === f.why && !g.skipped)).filter((f) => { const k = f.file + f.why; if (seen.has(k)) return false; seen.add(k); return true; });
    const meta = { ...parsed.meta, ...pageMeta, fixes, fixesKey: fixesKey(slug) };
    meta.lines = parsed.files.reduce((n, f) => n + f.code.trimEnd().split("\n").length, 0);
    fs.writeFileSync(path.join(tmp, "meta.json"), JSON.stringify(meta, null, 2) + "\n");
    fs.rmSync(dir, { recursive: true, force: true });
    fs.renameSync(tmp, dir);
    (old ? summary.updated : summary.added).push(slug);
    changed.push(slug);
  }
}

console.log(`Import: ${summary.total} in source, ${summary.added.length} added, ${summary.updated.length} updated, ${summary.unchanged} unchanged, ${Object.keys(summary.failed).length} could not be read.`);
fs.mkdirSync(path.join(ROOT, ".cache"), { recursive: true });
fs.writeFileSync(path.join(ROOT, ".cache/import.json"), JSON.stringify({ ...summary, changed }, null, 1));

if (!args.includes("--no-check")) {
  const { runChecks } = await import("./check.mjs");
  await runChecks({ only: FORCE || !changed.length ? null : changed, onlyMissing: !FORCE && !changed.length });
}
// Each category's moving picture (only the ones that are new or whose component changed).
if (!args.includes("--no-check")) {
  try { const { recordLoops } = await import("./record-loops.mjs"); await recordLoops(); }
  catch (e) { console.log("Category loops skipped: " + String(e.message).split("\n")[0]); }
}
const { writeReport } = await import("./report.mjs");
await writeReport();
syncHeld();

// Chat finder: one small embedding per component (needs internet only the first time, to fetch the free model).
try { const { embedFinder } = await import("./embed-finder.mjs"); await embedFinder(); }
catch (e) { console.log("Finder embeddings skipped: " + String(e.message).split("\n")[0] + " (the finder still works with tags alone)"); }
