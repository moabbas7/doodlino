// Records one short silent loop per category: its cover component doing its thing.
//   public/loops/<category>.webm + .mp4, and -dark versions (480 x 300, about 3.5 seconds, under 300 KB each)
//   content/loops.json   which component each category shows, so re-runs only record what changed
// node scripts/record-loops.mjs [category-slug ...] [--force]      (needs the previews: run a build first)
// If a component only moves when used, the script hovers, clicks, types or scrolls. If the cover barely moves, a livelier one from the same category is used.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);
import { chromium } from "playwright-core";
import sharp from "sharp";
import { serve } from "./lib/serve.mjs";
import { loadAll } from "./build-data.mjs";
import { slugify } from "./lib/parse.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/loops");
const BOOK = path.join(ROOT, "content/loops.json");
const W = 1200, H = 750, TAKE = 4.0, FADE = 0.5, LIMIT = 300 * 1024, ENOUGH = 5, WORKERS = Number(process.env.WORKERS || 3);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Not the blocking kind: other recordings keep running while one is being encoded.
const ff = async (args) => (await run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { encoding: "buffer", maxBuffer: 1 << 26 })).stdout;

const KIND = {
  click: ["Buttons", "Toggles", "Checkboxes", "Radio Groups", "Accordions", "Tabs", "Dialogs", "Drawers", "Menus", "Selects", "FAQs", "Steppers", "Paginations", "Date Pickers", "Alerts", "Notifications", "Carousels", "Sidebars", "Navigation", "Kanban", "Folders", "File Trees", "Games", "Counters", "File Uploads", "Lists", "Tables"],
  type: ["Inputs", "Forms", "Sign In", "Editors", "Command Palettes", "AI Chats", "Contact", "Newsletter"],
  scroll: ["Scroll Animations", "Pages", "Timelines"],
  stars: ["Ratings"],
  drag: ["Comparisons"],
  handles: ["Sliders"],
  faces: ["Avatars"],
};
// These categories are always recorded their own way, whatever was tried before.
const OWN = ["handles", "faces", "stars"];
/** A sensible thing to type into a box, going by what the box is for. Never words into a number, price, date, phone, email or code box. */
export const WORDS = "Hello there, Doodlino";
async function wordsFor(el) {
  const d = await el.evaluate((e) => { const lab = e.labels && e.labels[0] ? e.labels[0].textContent : ""; return { tag: e.tagName, type: (e.getAttribute("type") || "").toLowerCase(), mode: (e.getAttribute("inputmode") || "").toLowerCase(), max: e.maxLength > 0 ? e.maxLength : 0, hint: [e.name, e.id, e.placeholder, e.getAttribute("aria-label"), e.getAttribute("autocomplete"), e.getAttribute("pattern"), lab.slice(0, 40)].filter(Boolean).join(" ").toLowerCase(), value: e.value || "" }; }).catch(() => null);
  if (!d || d.tag === "TEXTAREA") return { text: WORDS, why: "text", hint: d ? d.hint.slice(0, 70) : "" }; // a big text box takes words
  const h = d.hint, is = (re) => re.test(h);
  let text = WORDS, why = "text";
  if (d.type === "email" || is(/e-?mail/)) { text = "hello@example.com"; why = "email"; }
  else if (d.type === "tel" || d.mode === "tel" || is(/phone|mobile|\btel\b/)) { text = "555 010 4477"; why = "phone"; }
  else if (d.max === 1 || is(/\botp\b|one-time|verification|passcode|\bpin\b|\bcode\b|digit/)) { text = "482913"; why = "code"; }
  else if (d.type === "date") { text = "03142027"; why = "date"; }
  else if (is(/\bdate\b|dd\/|mm\/|yyyy|birthday|check-?in|check-?out/)) { text = "14/03/2027"; why = "date"; }
  else if (is(/price|amount|budget|cost|salary|\bmin\b|\bmax\b|[$€£]/) && (d.mode === "numeric" || d.mode === "decimal" || d.type === "number" || /^[\d.,\s$€£]*$/.test(d.value))) { text = "180"; why = "price"; }
  else if (d.type === "number" || d.mode === "numeric" || d.mode === "decimal" || (d.value && /^[\d.,]+$/.test(d.value))) { text = "42"; why = "number"; }
  else if (d.type === "url" || is(/\burl\b|website/)) { text = "example.com"; why = "web address"; }
  if (d.max > 1 && text.length > d.max) text = text.slice(0, d.max);
  return { text, why, hint: h.slice(0, 70) };
}
const kindOf = (name) => Object.keys(KIND).find((k) => KIND[k].includes(name)) || "hover";

/** What a visitor would do, spread over the recording. The mouse always wanders over the component. */
async function act(page, kind, note = {}) {
  const end = Date.now() + TAKE * 1000 + 250;
  const wander = ["drag", "sweep", "stars", "handles", "faces"].includes(kind) ? null : (async () => { let i = 0; while (Date.now() < end) { const a = (i++ / 50) * Math.PI * 2; await page.mouse.move(W / 2 + Math.cos(a) * W * 0.3, H / 2 + Math.sin(a) * H * 0.22).catch(() => {}); await sleep(70); } })();
  const first = async (sel) => { for (const el of await page.locator(sel).all().catch(() => [])) { const b = await el.boundingBox().catch(() => null); if (b && b.width > 8 && b.height > 8 && b.y >= 0 && b.y + b.height <= H && b.x >= 0 && b.x + b.width <= W) return el; } return null; };
  try {
    if (kind === "click") {
      // Up to 5 different things a visitor could press, one after another.
      const all = [];
      for (const el of await page.locator('[role="switch"], [role="checkbox"], [role="radio"], [role="tab"], [role="option"], input[type="checkbox"], input[type="radio"], summary, button:not([disabled]), [role="button"]').all().catch(() => [])) { const b = await el.boundingBox().catch(() => null); if (b && b.width > 8 && b.height > 8 && b.y >= 0 && b.y + b.height <= H && b.x >= 0 && b.x + b.width <= W) all.push(el); if (all.length >= 12) break; }
      const picks = all.length > 5 ? [all[1], all[Math.floor(all.length / 2)], all[all.length - 1], all[0], all[2]] : all;
      await sleep(350);
      for (const el of picks) { if (Date.now() > end - 400) break; await el.click({ timeout: 600, noWaitAfter: true, force: true }).catch(() => {}); await sleep(Math.max(500, (TAKE * 1000 - 600) / Math.max(picks.length, 2))); }
    } else if (kind === "handles") {
      // A slider: drag each handle a little way and back, one after the other. Nothing is typed.
      const hs = []; for (const el of await page.locator('[role="slider"], input[type="range"]').all().catch(() => [])) { const b = await el.boundingBox().catch(() => null); if (b && b.width > 4 && b.height > 4 && b.y >= 0 && b.y + b.height <= H) hs.push(b); if (hs.length >= 2) break; }
      const pull = async (b, dx) => { const x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y, { steps: 4 }); await sleep(90); await page.mouse.down(); for (let i = 1; i <= 12; i++) { await page.mouse.move(x + dx * (1 - Math.cos((i / 12) * Math.PI)) / 2, y); await sleep(45); } await page.mouse.up(); b.x += dx; await sleep(120); };
      await sleep(450);
      if (hs.length === 1) { const span = Math.min(120, W * 0.1); await pull(hs[0], span); await pull(hs[0], -2 * span); await pull(hs[0], span); }
      else if (hs.length) { const gap = Math.abs(hs[1].x - hs[0].x), d = Math.max(24, Math.min(90, gap * 0.3)), [l, r] = hs[0].x <= hs[1].x ? hs : [hs[1], hs[0]]; await pull(l, d); await pull(r, -d); await pull(l, -d); await pull(r, d); }
      note.handles = hs.length;
      await page.mouse.move(W / 2, H - 16, { steps: 4 }).catch(() => {});
      await sleep(Math.max(0, end - Date.now()));
      return;
    } else if (kind === "faces") {
      // Avatars: only point at each face in turn, so its name pops up. No pressing, no dragging.
      const faces = []; for (const el of await page.locator("img, [role='img'], button").all().catch(() => [])) { const b = await el.boundingBox().catch(() => null); if (b && b.width >= 20 && b.width <= 160 && b.height >= 20 && b.height <= 160 && b.y >= 0 && b.y + b.height <= H && !faces.some((f) => Math.abs(f.x + f.width / 2 - b.x - b.width / 2) < 12 && Math.abs(f.y + f.height / 2 - b.y - b.height / 2) < 12)) faces.push(b); if (faces.length >= 6) break; }
      note.faces = faces.length;
      await sleep(400);
      const stay = Math.max(350, Math.min(650, (TAKE * 1000 - 900) / Math.max(faces.length, 1) - 120));
      for (let i = 0; i < faces.length && Date.now() < end - 450; i++) { const el = page.locator("img, [role='img'], button"); const b = faces[i]; let x = b.x + b.width / 2, y = b.y + b.height / 2; if (i > 0) { /* the row spreads out once the mouse is on it: find this face again */ const all = []; for (const e of await el.all().catch(() => [])) { const bb = await e.boundingBox().catch(() => null); if (bb && bb.width >= 20 && bb.width <= 160 && bb.height >= 20 && bb.height <= 160 && !all.some((f) => Math.abs(f.x - bb.x) < 12 && Math.abs(f.y - bb.y) < 12)) all.push(bb); } if (all[i]) { x = all[i].x + all[i].width / 2; y = all[i].y + all[i].height / 2; } } await page.mouse.move(x, y, { steps: 6 }); await sleep(stay); }
      await page.mouse.move(W / 2, H - 16, { steps: 5 }).catch(() => {});
      await sleep(Math.max(0, end - Date.now()));
      return;
    } else if (kind === "stars") {
      // A star rating: press each star in turn, so they fill 1 by 1 and each one pops as it is pressed. (prep() set it to 1 star first.)
      const stars = await page.locator('[role="radio"]:not([disabled])').all().catch(() => []);
      await sleep(550);
      for (const el of stars.slice(0, 5)) { const b = await el.boundingBox().catch(() => null); if (!b) continue; const x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y, { steps: 3 }); await sleep(130); await page.mouse.down(); await sleep(110); await page.mouse.up(); await sleep(280); }
      await page.mouse.move(W / 2, H - 20, { steps: 4 }).catch(() => {});
      await sleep(Math.max(0, end - Date.now()));
      return;
    } else if (kind === "sweep") {
      // Run the mouse slowly back and forth across the controls themselves, pressing at each end: star ratings, small rows of buttons.
      const boxes = [];
      for (const el of await page.locator('button, [role="radio"], [role="button"], label, svg').all().catch(() => [])) { const b = await el.boundingBox().catch(() => null); if (b && b.width > 6 && b.height > 6 && b.y >= 0 && b.y + b.height <= H) boxes.push(b); if (boxes.length >= 40) break; }
      if (boxes.length) {
        const x0 = Math.min(...boxes.map((b) => b.x)), x1 = Math.max(...boxes.map((b) => b.x + b.width)), y = boxes[0].y + boxes[0].height / 2;
        for (let i = 0; i <= 44 && Date.now() < end - 200; i++) { const t = (1 - Math.cos((i / 44) * Math.PI * 2)) / 2; await page.mouse.move(x0 + 6 + (x1 - x0 - 12) * t, y).catch(() => {}); if (i === 22 || i === 10) await page.mouse.click(x0 + 6 + (x1 - x0 - 12) * t, y).catch(() => {}); await sleep(85); }
      }
      return;
    } else if (kind === "drag") {
      // Press in the middle, drag left and right, let go: sliders, comparisons, cards you can move.
      const el = await first('[role="slider"], input[type="range"], [draggable="true"]');
      const b = el ? await el.boundingBox().catch(() => null) : null;
      const x = b ? b.x + b.width / 2 : W / 2, y = b ? b.y + b.height / 2 : H / 2;
      await page.mouse.move(x, y); await page.mouse.down();
      for (let i = 0; i <= 40 && Date.now() < end - 300; i++) { await page.mouse.move(x + Math.sin((i / 40) * Math.PI * 2) * W * 0.22, y + Math.sin((i / 20) * Math.PI) * 30).catch(() => {}); await sleep(85); }
      await page.mouse.up().catch(() => {});
      return;
    } else if (kind === "type") {
      const el = await first('textarea, input:not([type]), input[type="text"], input[type="email"], input[type="search"], input[type="password"], input[type="tel"], input[type="number"], input[type="url"], [contenteditable="true"]');
      if (el) { const w = await wordsFor(el); note.typed = w; await sleep(300); await el.click({ timeout: 800 }).catch(() => {}); if (w.why !== "text" && w.why !== "unknown") await page.keyboard.press("ControlOrMeta+A").catch(() => {}); await page.keyboard.type(w.text, { delay: w.text.length < 12 ? 220 : 130 }).catch(() => {}); }
    } else if (kind === "scroll") {
      for (let i = 0; i < 20 && Date.now() < end; i++) { await page.mouse.wheel(0, i < 10 ? 90 : -90).catch(() => {}); await sleep(190); }
    }
  } catch (e) { if (process.env.LOOPS_DEBUG) console.log("    step failed:", String(e.message).split("\n")[0].slice(0, 140)); }
  await wander;
}

/** Before the recording starts: put a star rating on 1 star, so the loop can fill them up. */
async function prep(page, kind) {
  if (kind !== "stars") return;
  const el = page.locator('[role="radio"]:not([disabled])').first();
  await el.click({ timeout: 1500 }).catch(() => {});
  await page.mouse.move(W / 2, H - 20).catch(() => {});
  await sleep(500);
}

/** One raw recording. Returns the file and where the interesting part starts.
 *  view is for zoomed loops. Normally { x, y, w, h }: the page is recorded untouched and cut down to that part afterwards (sharp up to 2.5 times).
 *  For a very small component, { page: true, z, tx, ty }: the page is drawn bigger for this recording only, so it stays sharp. shot = where to save a matching still. */
async function shoot(browser, port, slug, theme, kind, tmp, view = null, shot = null) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: view && !view.page ? 2 : 1, colorScheme: theme, recordVideo: { dir: tmp, size: view ? { width: W, height: H } : { width: 960, height: 600 } } });
  const t0 = Date.now();
  const page = await ctx.newPage();
  page.on("dialog", (d) => d.dismiss().catch(() => {}));
  // Nothing can be selected while recording, so text and pictures never turn blue. Boxes you type in still work.
  await page.addInitScript((css) => { const add = () => { const st = document.createElement("style"); st.textContent = css; document.documentElement.appendChild(st); }; if (document.documentElement) add(); else document.addEventListener("readystatechange", add, { once: true }); },
    "*{-webkit-user-select:none!important;user-select:none!important}input,textarea,[contenteditable],[contenteditable] *{-webkit-user-select:text!important;user-select:text!important}::selection{background:transparent!important}img,a,svg{-webkit-user-drag:none!important}");
  if (view?.page) await page.addInitScript((css) => { const add = () => { const st = document.createElement("style"); st.textContent = css; document.documentElement.appendChild(st); }; if (document.documentElement) add(); else document.addEventListener("readystatechange", add, { once: true }); },
    `html{overflow:hidden!important}body{transform:translate(${view.tx.toFixed(1)}px,${view.ty.toFixed(1)}px) scale(${view.z.toFixed(3)})!important;transform-origin:0 0!important}`);
  await page.goto(`http://127.0.0.1:${port}/previews/${slug}/?theme=${theme}&card=1`, { waitUntil: "load", timeout: 30000 }).catch(() => {});
  await sleep(350); // short, so entry animations are part of the loop
  await prep(page, kind);
  const start = (Date.now() - t0) / 1000;
  // The still is the picture at the loop's first frame, so the card fades from one to the other without a jump.
  const still = shot ? sleep(FADE * 1000).then(() => page.screenshot({ type: "png", clip: view && !view.page ? { x: view.x, y: view.y, width: view.w, height: view.h } : undefined })).then((png) => sharp(png).resize(800, 500).webp({ quality: 84 }).toFile(shot)).catch(() => {}) : null;
  const note = {}; await act(page, kind, note); if (process.env.LOOPS_DEBUG) console.log("   ", slug, theme, kind, JSON.stringify(note), view ? (view.page ? "page zoom" : "crop") : "plain");
  await still;
  await sleep(500);
  const video = page.video();
  await ctx.close();
  return { file: await video.path(), start };
}

/** Cut, scale, and blend the end into the start so the loop has no visible seam. Then squeeze under the size limit. */
async function encode(raw, start, base, view = null) {
  const cut = view && !view.page ? `crop=${Math.round(view.w)}:${Math.round(view.h)}:${Math.round(view.x)}:${Math.round(view.y)},` : "";
  const chain = `[0:v]fps=24,${cut}scale=480:300:flags=lanczos,split[a][b];[a]trim=${FADE}:${TAKE},setpts=PTS-STARTPTS[m];[b]trim=0:${FADE},setpts=PTS-STARTPTS[h];[m][h]xfade=transition=fade:duration=${FADE}:offset=${TAKE - 2 * FADE},format=yuv420p[v]`;
  const input = ["-ss", start.toFixed(2), "-t", String(TAKE + 0.2), "-i", raw, "-filter_complex", chain, "-map", "[v]", "-an"];
  for (let crf = 32; crf <= 56; crf += 6) { await ff([...input, "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", String(crf), "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", base + ".webm"]); if (fs.statSync(base + ".webm").size <= LIMIT) break; }
  for (let crf = 25; crf <= 41; crf += 4) { await ff([...input, "-c:v", "libx264", "-profile:v", "main", "-preset", "slow", "-crf", String(crf), "-movflags", "+faststart", base + ".mp4"]); if (fs.statSync(base + ".mp4").size <= LIMIT) break; }
}

/** How much the picture changes between frames a third of the way apart: the biggest average difference (0 to 255) in any 12 x 12 patch, so a small component that moves well still counts. */
export async function movement(file) {
  let raw; try { raw = await ff(["-i", file, "-vf", "select='eq(n\\,0)+eq(n\\,28)+eq(n\\,56)',scale=96:60,format=gray", "-fps_mode", "passthrough", "-f", "rawvideo", "-"]); } catch { return -1; }
  const n = 96 * 60; if (raw.length < n * 3) return -1; // too short to be a full loop
  const diff = (a, b) => { let top = 0; for (let by = 0; by < 5; by++) for (let bx = 0; bx < 8; bx++) { let s = 0; for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const i = (by * 12 + y) * 96 + bx * 12 + x; s += Math.abs(raw[a * n + i] - raw[b * n + i]); } top = Math.max(top, s / 144); } return top; };
  return Math.max(diff(0, 1), diff(1, 2), diff(0, 2));
}

/** Where the component sits in a loop: the box of everything that differs from the flat background, over the whole loop.
 *  Sizes and centre are fractions of the card. flat = false when the background is not one flat colour (then the component fills the card). */
export async function measureBox(file) {
  const BW = 480, BH = 300, n = BW * BH * 3;
  let raw; try { raw = await ff(["-i", file, "-vf", `select='not(mod(n\\,9))',scale=${BW}:${BH},format=rgb24`, "-fps_mode", "passthrough", "-f", "rawvideo", "-"]); } catch { return null; }
  const frames = Math.floor(raw.length / n); if (!frames) return null;
  const at = (x, y) => { const i = (y * BW + x) * 3; return [raw[i], raw[i + 1], raw[i + 2]]; };
  const corners = [at(3, 3), at(BW - 4, 3), at(3, BH - 4), at(BW - 4, BH - 4)];
  const bg = [0, 1, 2].map((c) => corners.map((p) => p[c]).sort((a, b) => a - b)[1]);
  if (corners.some((p) => p.some((v, c) => Math.abs(v - bg[c]) > 8))) return { flat: false, w: 1, h: 1, cx: 0.5, cy: 0.5, edge: true };
  const cols = new Uint16Array(BW), rows = new Uint16Array(BH), seen = new Uint8Array(BW * BH);
  for (let f = 0; f < frames; f++) for (let p = 0; p < BW * BH; p++) { if (seen[p]) continue; const i = f * n + p * 3; if (Math.abs(raw[i] - bg[0]) > 6 || Math.abs(raw[i + 1] - bg[1]) > 6 || Math.abs(raw[i + 2] - bg[2]) > 6) seen[p] = 1; }
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) if (seen[y * BW + x]) { cols[x]++; rows[y]++; }
  let x0 = 0, x1 = BW - 1, y0 = 0, y1 = BH - 1;
  while (x0 < BW && cols[x0] < 3) x0++; while (x1 > x0 && cols[x1] < 3) x1--; while (y0 < BH && rows[y0] < 3) y0++; while (y1 > y0 && rows[y1] < 3) y1--;
  if (x0 >= BW || y0 >= BH) return null; // nothing but background
  return { flat: true, w: (x1 - x0 + 1) / BW, h: (y1 - y0 + 1) / BH, cx: (x0 + x1 + 1) / 2 / BW, cy: (y0 + y1 + 1) / 2 / BH, edge: x0 < 3 || y0 < 3 || x1 > BW - 4 || y1 > BH - 4 };
}
const SMALL = 0.7, AIM = 0.8; // smaller than 70% of the card in both directions: zoom in to about 80%
const fillOf = (b) => Math.max(b.w, b.h);

/** Plays every category's recording steps with no video, and says which ones select something (it would turn blue) or type words into the wrong kind of box. */
export async function auditLoops() {
  const book = JSON.parse(fs.readFileSync(BOOK, "utf8")), { visible } = loadAll(), out = {};
  const nameOf = Object.fromEntries(visible.map((m) => [slugify(m.category), m.category]));
  const srv = await serve({ dir: path.join(ROOT, "public"), base: "" }), browser = await chromium.launch({ channel: "chrome", headless: true });
  const todo = Object.keys(book); let i = 0;
  await Promise.all(Array.from({ length: WORKERS }, async () => { while (i < todo.length) { const slug = todo[i++], e = book[slug]; const kind = OWN.includes(kindOf(nameOf[slug])) ? kindOf(nameOf[slug]) : e.action;
    const ctx = await browser.newContext({ viewport: { width: W, height: H } }), page = await ctx.newPage(); page.on("dialog", (d) => d.dismiss().catch(() => {}));
    await page.addInitScript(() => { window.__sel = 0; document.addEventListener("selectionchange", () => { const s = getSelection(); const a = document.activeElement; if (s && !s.isCollapsed && String(s).trim().length > 0 && !(a && /INPUT|TEXTAREA/.test(a.tagName)) && !(a && a.isContentEditable)) window.__sel = Math.max(window.__sel, String(s).length); }); });
    const note = {};
    try { await page.goto(`http://127.0.0.1:${srv.port}/previews/${e.slug}/?theme=light&card=1`, { waitUntil: "load", timeout: 30000 }); await sleep(350); await prep(page, kind); await act(page, kind, note); note.selected = await page.evaluate(() => window.__sel).catch(() => 0); } catch {}
    out[slug] = { kind, ...note }; await ctx.close(); } }));
  await browser.close(); await srv.close(); return out;
}

export async function recordLoops({ only = null, force = false, quiet = false, lively = false, zoom = false, redo = false } = {}) {
  const { visible } = loadAll();
  const book = fs.existsSync(BOOK) ? JSON.parse(fs.readFileSync(BOOK, "utf8")) : {};
  const cats = {};
  for (const m of visible) (cats[slugify(m.category)] ||= { name: m.category, list: [] }).list.push(m);
  const todo = [];
  for (const [slug, c] of Object.entries(cats)) {
    c.list.sort((a, b) => (b.added || "").localeCompare(a.added || "") || a.name.localeCompare(b.name));
    if (only && !only.includes(slug)) continue;
    const have = book[slug] && c.list.some((m) => m.slug === book[slug].slug && m.sourceHash === book[slug].key) && ["", "-dark"].every((t) => [".webm", ".mp4"].every((e) => fs.existsSync(path.join(OUT, slug + t + e))));
    if (zoom ? !!book[slug] && have : !have || force) todo.push(slug);
  }
  for (const slug of Object.keys(book)) if (!cats[slug]) { delete book[slug]; for (const t of ["", "-dark"]) for (const e of [".webm", ".mp4", ".webp"]) fs.rmSync(path.join(OUT, slug + t + e), { force: true }); }
  if (!todo.length) { if (!quiet) console.log("Category loops: all up to date."); fs.writeFileSync(BOOK, JSON.stringify(book, null, 1) + "\n"); return book; }
  if (!fs.existsSync(path.join(ROOT, "public/previews", cats[todo[0]].list[0].slug, "index.html"))) { console.log("Category loops skipped: build the previews first (npm run build)."); return book; }
  try { await ff(["-version"]); } catch { console.log("Category loops skipped: ffmpeg is not installed."); return book; }
  fs.mkdirSync(OUT, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "loops-"));
  const srv = await serve({ dir: path.join(ROOT, "public"), base: "" });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  console.log(`Recording ${todo.length} category loop(s)...`);
  let i = 0, done = 0;
  const files = (slug) => ["", "-dark"].flatMap((t) => [".webm", ".mp4", ".webp"].map((e) => path.join(OUT, slug + t + e)));
  /** If the component is small in its card, record the loop again zoomed in on it (about 80% of the card), with stills to match. */
  const zoomIn = async (slug) => {
    const c = cats[slug], entry = book[slug]; if (!entry) return;
    const light = path.join(OUT, slug + ".webm");
    if (entry.zoom && fs.existsSync(path.join(OUT, slug + ".webp")) && !force) return;
    const kind = OWN.includes(kindOf(c.name)) ? kindOf(c.name) : entry.action;
    let box = entry.zoom ? null : await measureBox(light);
    // A loop that is already zoomed is measured from a fresh plain take.
    if (!box) { const base = path.join(tmp, slug + "-plain"); try { const r = await shoot(browser, srv.port, entry.slug, "light", kind, tmp); await encode(r.file, r.start, base); fs.rmSync(r.file, { force: true }); box = await measureBox(base + ".webm"); } catch {} }
    if (!box || !box.flat || fillOf(box) >= SMALL) return;
    // In page pixels: the component's centre goes to the middle of the card.
    let z = Math.min(5, AIM / fillOf(box)), cx = box.cx * W, cy = box.cy * H, got = null;
    if (z < 1.08) return;
    const viewOf = () => { if (z > 2.5) return { page: true, z, tx: W / 2 - z * cx, ty: H / 2 - z * cy }; const w = W / z, h = H / z; return { z, w, h, x: Math.min(W - w, Math.max(0, cx - w / 2)), y: Math.min(H - h, Math.max(0, cy - h / 2)) }; };
    for (let n = 0; n < 7; n++) {
      const view = viewOf(), base = path.join(tmp, `${slug}-zoom${n}`);
      let b = null, score = -1;
      try { const r = await shoot(browser, srv.port, entry.slug, "light", kind, tmp, view, base + ".webp"); await encode(r.file, r.start, base, view); fs.rmSync(r.file, { force: true }); b = await measureBox(base + ".webm"); score = await movement(base + ".webm"); } catch {}
      if (process.env.LOOPS_DEBUG) console.log("   ", slug, "try", n, "z", z.toFixed(2), b ? `${Math.round(b.w * 100)}x${Math.round(b.h * 100)} at ${Math.round(b.cx * 100)},${Math.round(b.cy * 100)} flat ${b.flat} edge ${b.edge}` : "no box", "move", score.toFixed(1));
      if (!b || score < 0) continue;
      const f = fillOf(b), ok = b.flat && !b.edge && f >= 0.74 && f <= 0.86 && score >= 1;
      if (b.flat && !b.edge && f <= 0.9 && f > fillOf(box) && score >= 1 && (!got || Math.abs(f - AIM) < Math.abs(got.f - AIM))) got = { view, base, f, score, box: b };
      if (ok) break;
      // Too big or cut off: pull back. Otherwise aim again, and re-centre on what was measured.
      if (!b.flat || b.edge) z = Math.max(1, z * 0.9);
      else if (f < 0.6 || score < 1) continue; // a take where the component did not do its thing: same framing again
      else { cx += ((b.cx - 0.5) * W) / z; cy += ((b.cy - 0.5) * H) / z; z = Math.max(1, Math.min(5, (z * AIM) / f)); }
    }
    if (!got) { console.log("  could not zoom " + slug + " cleanly, left as it was"); return; }
    const dark = path.join(tmp, slug + "-zoomdark"); let darkScore = -1, darkBox = null;
    for (let n = 0; n < 7 && darkScore < Math.min(ENOUGH, Math.max(1, got.score * 0.5)); n++) {
      const take = dark + n;
      try { const r = await shoot(browser, srv.port, entry.slug, "dark", kind, tmp, got.view, take + ".webp"); await encode(r.file, r.start, take, got.view); fs.rmSync(r.file, { force: true }); const sc = await movement(take + ".webm"); const db = await measureBox(take + ".webm"); /* the dark take must be framed as well as the light one */ if (sc > darkScore && fs.existsSync(take + ".webp") && db && db.flat && !db.edge && fillOf(db) >= 0.68 && fillOf(db) <= 0.9) { darkScore = sc; darkBox = db; for (const e of [".webm", ".mp4", ".webp"]) fs.copyFileSync(take + e, dark + e); } } catch {}
    }
    if (darkScore < 1 || !fs.existsSync(got.base + ".webp")) { console.log("  zoomed dark version failed for " + slug + ", left as it was"); return; }
    for (const e of [".webm", ".mp4", ".webp"]) { fs.copyFileSync(got.base + e, path.join(OUT, slug + e)); fs.copyFileSync(dark + e, path.join(OUT, slug + "-dark" + e)); }
    book[slug] = { ...entry, action: kind, movement: +got.score.toFixed(2), dark: +darkScore.toFixed(2), zoom: +got.view.z.toFixed(2), how: got.view.page ? "page" : "crop", was: +fillOf(box).toFixed(2), fill: +got.f.toFixed(2), fillDark: darkBox ? +fillOf(darkBox).toFixed(2) : undefined };
    console.log(`  zoomed ${slug}: ${Math.round(fillOf(box) * 100)}% -> ${Math.round(got.f * 100)}% of the card`);
  };
  const one = async (slug) => {
    if (zoom) return zoomIn(slug);
    const c = cats[slug]; const wanted = kindOf(c.name);
    // Tries: the cover the way its category is used, the cover with other actions, then livelier neighbours.
    let tries = [[c.list[0], wanted], ...["hover", "click", "type", "scroll"].filter((k) => k !== wanted).slice(0, 2).map((k) => [c.list[0], k]), ...c.list.slice(1, 4).map((m) => [m, wanted])];
    // A second, wider search for categories that came out too quiet: every action on up to 6 components.
    // Redo: the same component again, with today's steps (up to 3 takes).
    const before = book[slug], same = redo && before ? c.list.find((m) => m.slug === before.slug) : null;
    if (same) { const k = OWN.includes(wanted) ? wanted : before.action; tries = [[same, k], [same, k], [same, k]]; }
    if (lively) tries = c.list.slice(0, 6).flatMap((m) => [...new Set([wanted === "stars" ? "sweep" : wanted, "sweep", "click", "drag", "hover", "scroll", "type"])].map((k) => [m, k])).slice(0, 24);
    let best = null;
    for (const [m, kind] of tries) {
      const base = path.join(tmp, `${slug}-${m.slug}-${kind}`);
      try { const r = await shoot(browser, srv.port, m.slug, "light", kind, tmp); await encode(r.file, r.start, base); fs.rmSync(r.file, { force: true }); } catch (e) { continue; }
      const score = await movement(base + ".webm");
      if (score < 0) continue; // a bad take
      if (!best || score > best.score) best = { m, kind, score, base };
      if (score >= ENOUGH) break;
    }
    if (!best) { console.log("  could not record " + slug); return; }
    if (lively && book[slug] && book[slug].movement >= best.score) return; // the one we have is at least as lively
    const dark = path.join(tmp, `${slug}-dark`);
    // The dark take must move too: keep the liveliest of up to 5 takes.
    let darkOk = false, darkScore = -1;
    for (let n = 0; n < 5 && darkScore < Math.min(ENOUGH, Math.max(1, best.score * 0.5)); n++) {
      const take = dark + "-" + n;
      try { const r = await shoot(browser, srv.port, best.m.slug, "dark", best.kind, tmp); await encode(r.file, r.start, take); fs.rmSync(r.file, { force: true }); const sc = await movement(take + ".webm"); if (sc > darkScore) { darkScore = sc; for (const e of [".webm", ".mp4"]) fs.copyFileSync(take + e, dark + e); darkOk = sc >= 0; } } catch {}
    }
    if (!darkOk) { console.log("  dark version failed for " + slug); return; }
    for (const e of [".webm", ".mp4"]) { fs.copyFileSync(best.base + e, path.join(OUT, slug + e)); fs.copyFileSync(dark + e, path.join(OUT, slug + "-dark" + e)); }
    book[slug] = { slug: best.m.slug, key: best.m.sourceHash, action: best.kind, movement: +best.score.toFixed(2), dark: +darkScore.toFixed(2), swapped: best.m.slug !== c.list[0].slug ? c.list[0].slug : undefined };
    for (const t of ["", "-dark"]) fs.rmSync(path.join(OUT, slug + t + ".webp"), { force: true }); // a new loop: any old zoomed still no longer matches
    if (!same || before.zoom) await zoomIn(slug); // a redo keeps a plain card plain
    if (++done % 10 === 0) { console.log(`  ${done}/${todo.length}`); fs.writeFileSync(BOOK, JSON.stringify(book, null, 1) + "\n"); }
  };
  await Promise.all(Array.from({ length: WORKERS }, async () => { while (i < todo.length) { const slug = todo[i++]; try { await one(slug); } catch (e) { console.log("  failed " + slug + ": " + String(e.message).split("\n")[0].slice(0, 120)); } } }));
  await browser.close(); await srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
  fs.writeFileSync(BOOK, JSON.stringify(Object.fromEntries(Object.entries(book).sort(([a], [b]) => a.localeCompare(b))), null, 1) + "\n");
  const swapped = Object.entries(book).filter(([, v]) => v.swapped);
  console.log(`Category loops: ${Object.keys(book).length} of ${Object.keys(cats).length} categories have one. ${swapped.length} use a livelier component than the newest.`);
  return book;
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--audit")) {
  const a = await auditLoops();
  for (const [k, v] of Object.entries(a)) if (v.selected || (v.typed && v.typed.why !== "text") || v.handles !== undefined || v.faces !== undefined) console.log(k, JSON.stringify(v));
  console.log("typed plain words:", Object.entries(a).filter(([, v]) => v.typed && v.typed.why === "text").map(([k, v]) => k + " [" + (v.typed.hint || "").slice(0, 40) + "]").join("; "));
  console.log("audited", Object.keys(a).length);
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  await recordLoops({ only: only.length ? only : null, force: process.argv.includes("--force") || process.argv.includes("--lively") || process.argv.includes("--redo"), lively: process.argv.includes("--lively"), zoom: process.argv.includes("--zoom"), redo: process.argv.includes("--redo") });
}
