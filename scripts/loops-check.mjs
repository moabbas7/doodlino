// After a build: Staff picks is gone, every category has a moving picture in light and dark with real movement,
// videos off screen are not loaded, and the Home headline finishes in time on a first visit with a slow connection.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { serve } from "./lib/serve.mjs";
import { movement } from "./record-loops.mjs";
import { BASE_PATH } from "../site.config.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
let bad = 0; const say = (ok, what, note = "") => { if (!ok) bad++; console.log((ok ? "PASS " : "FAIL ") + what + (note ? "  (" + note + ")" : "")); };

const cats = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/generated/categories.json"), "utf8"));
const still = [], big = [], missing = []; let bytes = 0;
for (const c of cats) for (const t of ["", "-dark"]) {
  for (const e of [".webm", ".mp4"]) { const f = path.join(OUT, "loops", c.slug + t + e); if (!fs.existsSync(f)) { missing.push(c.slug + t + e); continue; } const s = fs.statSync(f).size; bytes += s; if (s > 300 * 1024) big.push(c.slug + t + e); }
  const f = path.join(OUT, "loops", c.slug + t + ".webm"); if (fs.existsSync(f) && (await movement(f)) < 1) still.push(c.slug + t);
}
say(!missing.length && cats.every((c) => c.loop), `all ${cats.length} categories have a video in light and dark`, missing.slice(0, 6).join(" "));
say(!big.length, "every video is under 300 KB", big.join(" ") || (bytes / 1048576).toFixed(1) + " MB in all");
say(!still.length, "every video has real movement", still.join(" "));
const text = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (["model", "previews", "stills", "og", "loops"].includes(e.name) ? [] : text(path.join(d, e.name))) : /\.(html|js|txt|json)$/.test(e.name) ? [path.join(d, e.name)] : []);
say(!text(OUT).some((f) => /staff picks|StaffPicks|picks-h/i.test(fs.readFileSync(f, "utf8"))), '"Staff picks" is gone from the built site');

const srv = await serve({ dir: OUT, base: BASE_PATH });
const origin = `http://127.0.0.1:${srv.port}${BASE_PATH}`;
const b = await chromium.launch({ channel: "chrome", headless: true });
{ // videos load only when their card is on screen
  const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const got = new Set(); page.on("request", (r) => { const m = r.url().match(/\/loops\/([^.]+)\./); if (m) got.add(m[1]); });
  await page.goto(origin + "/categories/", { waitUntil: "load" }); await page.waitForTimeout(2500);
  const first = got.size, playing = await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => !v.paused && v.readyState >= 2).length);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(2000);
  const paused = await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => { const r = v.getBoundingClientRect(); return (r.bottom < -100 || r.top > innerHeight + 100) && !v.paused; }).length);
  say(first > 0 && first < 30 && playing > 0, "only cards on screen load a video", `${first} of ${cats.length} loaded at the top, ${playing} playing`);
  say(got.size > first && paused === 0, "more load on scrolling, and the ones left behind pause", `${got.size} loaded after scrolling, ${paused} still playing off screen`);
  const rm = await (await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" })).newPage();
  await rm.goto(origin + "/categories/", { waitUntil: "load" }); await rm.waitForTimeout(1200);
  say((await rm.evaluate(() => document.querySelectorAll("video").length)) === 0, "reduced motion keeps the still pictures");
}
{ // headline: empty cache, slow connection
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 300, downloadThroughput: 400 * 1024 / 8, uploadThroughput: 400 * 1024 / 8 });
  await page.addInitScript(() => { window.__t = {}; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "first-contentful-paint") window.__t.fcp = e.startTime; }).observe({ type: "paint", buffered: true });
    const tick = () => { const L = document.querySelectorAll(".hero-letter"); if (L.length) { const done = [...L].every((el) => { const s = getComputedStyle(el); return s.opacity === "1" && !el.getAnimations().some((a) => a.playState !== "finished"); }) && !document.documentElement.classList.contains("hero-wait"); if (done && window.__t.fcp !== undefined && window.__t.done === undefined) window.__t.done = performance.now(); } if (window.__t.done === undefined) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  await page.goto(origin + "/", { waitUntil: "load", timeout: 120000 }); await page.waitForTimeout(2500);
  const t = await page.evaluate(() => ({ ...window.__t, cls: document.documentElement.className }));
  say(t.done !== undefined && t.done - t.fcp <= 1200, "headline finished within 1.2 s of the page showing (empty cache, slow connection)", `page showed at ${Math.round(t.fcp)} ms, headline done ${Math.round(t.done - t.fcp)} ms later, ${/hero-go/.test(t.cls) ? "animated" : "shown without animation"}`);
  say(await page.evaluate(() => !/staff picks/i.test(document.body.innerText)), 'no "Staff picks" on Home');
}
await b.close(); await srv.close();
let total = 0; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else total += fs.statSync(p).size; } }; walk(OUT);
say(total < 700 * 1048576, "site is under 700 MB", (total / 1048576).toFixed(1) + " MB");
process.exit(bad ? 1 : 0);
