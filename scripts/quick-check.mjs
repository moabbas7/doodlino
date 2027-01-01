// A one-minute check of the built site, without pictures: Home, Components and one component page load with no errors,
// the headline is there, and Home has more than 10 animations.
import path from "node:path"; import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { serve } from "./lib/serve.mjs";
import { BASE_PATH } from "../site.config.mjs";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srv = await serve({ dir: path.join(ROOT, "out"), base: BASE_PATH });
const origin = `http://127.0.0.1:${srv.port}${BASE_PATH}`;
const b = await chromium.launch({ channel: "chrome", headless: true });
let bad = 0;
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const page = await (await b.newContext({ viewport: vp })).newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(e.message.slice(0, 140))); page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text().slice(0, 140)); });
  const missing = []; page.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(origin)) missing.push(r.url().replace(origin, "")); });
  for (const url of ["/", "/components/", "/components/pulse-metric-stats/"]) {
    await page.goto(origin + url, { waitUntil: "load" }); await page.waitForTimeout(1500);
    const info = await page.evaluate(() => {
      const q = (s) => document.querySelector(s)?.getBoundingClientRect();
      const r = (x) => x && [Math.round(x.left), Math.round(x.top), Math.round(x.width), Math.round(x.height)];
      return { h1: document.querySelector("h1")?.getAttribute("aria-label") || document.querySelector("h1")?.textContent?.slice(0, 50), anims: document.getAnimations().length, side: document.documentElement.scrollWidth - innerWidth,
        hero: r(q(".hero")), line1: r(q(".hero-line1")), lastLetter: r(document.querySelectorAll(".hero-letter")[12]?.getBoundingClientRect()), o: r(document.querySelectorAll(".hero-letter")[10]?.getBoundingClientRect()), doodle: r(q(".hero-doodle")), line2: r(q(".hero-line2")), rings: document.querySelectorAll(".count svg").length };
    });
    const ok = !errors.length && !missing.length && info.h1 && (url !== "/" || (info.anims > 10 && /F\*ck AI slop/.test(info.h1)));
    if (!ok) bad++;
    console.log(ok ? "PASS" : "FAIL", vp.width, url, JSON.stringify(info), errors.join(" | "), missing.join(" "));
    errors.length = 0; missing.length = 0;
  }
}
await b.close(); await srv.close();
process.exit(bad ? 1 : 0);
