// Opens every component's preview once in a sandboxed frame (the same way the site shows it),
// records errors, and takes the still pictures: public/stills/<slug>.webp, <slug>-dark.webp and public/og/<slug>.jpg.
// Run: node scripts/check.mjs [slug ...]      Results: content/status.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { serve } from "./lib/serve.mjs";
import { buildPreviews } from "./build-previews.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content/components");
const STATUS = path.join(ROOT, "content/status.json");
const STILLS = path.join(ROOT, "public/stills");
const OG = path.join(ROOT, "public/og");
export const SANDBOX = "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox";
const W = 1200, H = 750;
const IGNORE = /ResizeObserver loop|Failed to load resource|net::ERR_|favicon|\[Violation\]|WebGL.*(fallback|deprecated)|GPU stall|Autoplay|play\(\) (request|failed)|AbortError|NotAllowedError/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function runChecks({ only = null, onlyMissing = false } = {}) {
  const all = fs.readdirSync(CONTENT).filter((s) => fs.existsSync(path.join(CONTENT, s, "meta.json"))).sort();
  const status = fs.existsSync(STATUS) ? JSON.parse(fs.readFileSync(STATUS, "utf8")) : {};
  const keyOf = (slug) => { const m = JSON.parse(fs.readFileSync(path.join(CONTENT, slug, "meta.json"), "utf8")); return m.sourceHash + ":" + (m.fixesKey || ""); };
  let todo = only ? all.filter((s) => only.includes(s)) : all;
  if (onlyMissing) todo = todo.filter((s) => !status[s] || status[s].key !== keyOf(s) || !fs.existsSync(path.join(STILLS, s + ".webp")));
  if (!todo.length) { console.log("Check: nothing new to test."); return status; }

  console.log(`Building ${todo.length} preview(s)...`);
  const built = await buildPreviews(todo);
  fs.mkdirSync(STILLS, { recursive: true }); fs.mkdirSync(OG, { recursive: true });

  const host = (url, res) => {
    if (url.pathname !== "/__host") return false;
    const slug = url.searchParams.get("slug"), theme = url.searchParams.get("theme") || "light";
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(`<!doctype html><html><body style="margin:0;background:#888"><iframe id="f" sandbox="${SANDBOX}" allow="clipboard-write" style="border:0;display:block;width:${W}px;height:${H}px" src="/previews/${slug}/?theme=${theme}&card=1"></iframe></body></html>`);
    return true;
  };
  const srv = await serve({ dir: path.join(ROOT, "public"), extra: host });
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--autoplay-policy=no-user-gesture-required"] });
  let done = 0, i = 0;

  const checkOne = async (slug) => {
    const out = { ok: false, errors: [], warnings: [], key: keyOf(slug), checked: new Date().toISOString().slice(0, 10) };
    if (built.failed[slug]) { out.errors.push("build: " + built.failed[slug]); return out; }
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errs = new Set(), warns = new Set();
    page.on("pageerror", (e) => { if (!IGNORE.test(e.message)) errs.add("error: " + e.message.slice(0, 300)); });
    page.on("console", (m) => { if (m.type() === "error" && !IGNORE.test(m.text())) warns.add("console: " + m.text().slice(0, 200)); });
    page.on("response", (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) warns.add(`missing file (${r.status()}): ${r.url().slice(0, 140)}`); });
    try {
      for (const theme of ["light", "dark"]) {
        await page.goto(`http://127.0.0.1:${srv.port}/__host?slug=${slug}&theme=${theme}`, { waitUntil: "load", timeout: 30000 });
        await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
        await sleep(theme === "light" ? 6000 : 5000);
        const frame = page.frames().find((f) => f.url().includes(`/previews/${slug}/`));
        if (!frame) { errs.add("preview frame did not load"); break; }
        const info = await frame.evaluate(() => { const r = document.getElementById("root"); return { errors: window.__errors || [], kids: r ? r.childElementCount : 0, h: r ? r.scrollHeight : 0, failed: document.documentElement.hasAttribute("data-error") && /This preview could not start/.test(document.body.innerText) }; }).catch((e) => ({ errors: ["could not read frame: " + e.message], kids: 1, h: 1 }));
        for (const e of info.errors) { if (IGNORE.test(e)) continue; (/^rejection/.test(e) ? warns : errs).add(e.slice(0, 300)); }
        if (!info.kids) errs.add("nothing rendered");
        let shot = await page.locator("#f").screenshot({ type: "png" });
        // A frame that is still one flat colour (slow WebGL or heavy filters in the headless test browser) gets a second, longer look on its own page.
        const flat = (await sharp(shot).stats()).channels.slice(0, 3).every((c) => c.stdev < 1.5);
        if (flat) {
          await page.goto(`http://127.0.0.1:${srv.port}/previews/${slug}/?theme=${theme}&card=1`, { waitUntil: "load", timeout: 30000 });
          await sleep(9000);
          shot = await page.screenshot({ type: "png" });
        }
        if (theme === "light") {
          await sharp(shot).resize(800, 500).webp({ quality: 72, effort: 5 }).toFile(path.join(STILLS, slug + ".webp"));
          await sharp(shot).resize(1200, 630, { fit: "cover", position: "top" }).jpeg({ quality: 74, mozjpeg: true }).toFile(path.join(OG, slug + ".jpg"));
        } else await sharp(shot).resize(800, 500).webp({ quality: 72, effort: 5 }).toFile(path.join(STILLS, slug + "-dark.webp"));
      }
    } catch (e) { errs.add("check failed: " + String(e.message).split("\n")[0].slice(0, 200)); }
    await ctx.close();
    out.errors.push(...errs); out.warnings.push(...[...warns].slice(0, 8));
    out.ok = out.errors.length === 0;
    return out;
  };

  const worker = async () => {
    while (i < todo.length) {
      const slug = todo[i++];
      status[slug] = await checkOne(slug);
      done++;
      if (!status[slug].ok) console.log(`  broken  ${slug}: ${status[slug].errors[0]}`);
      if (done % 25 === 0) { console.log(`  ${done}/${todo.length} tested`); fs.writeFileSync(STATUS, JSON.stringify(status, null, 1) + "\n"); }
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  await browser.close(); await srv.close();
  const sorted = Object.fromEntries(Object.keys(status).sort().map((k) => [k, status[k]]));
  fs.writeFileSync(STATUS, JSON.stringify(sorted, null, 1) + "\n");
  const bad = todo.filter((s) => !status[s].ok);
  console.log(`Check: ${todo.length - bad.length} of ${todo.length} run with no errors, ${bad.length} broken.`);
  return sorted;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  await runChecks({ only: only.length ? only : null });
  const { writeReport } = await import("./report.mjs");
  await writeReport();
}
