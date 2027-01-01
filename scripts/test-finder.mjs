// node scripts/test-finder.mjs
// Asks the chat finder 30 everyday things, the way a person would type them (typos and slang included), and writes FINDER_TEST.md.
// It runs the same engine the browser runs, twice: with the tags alone, and with the tags plus the small model.
// The checks below were written from what a person would expect to see, not from what the finder happens to return.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { buildFinder } from "./build-finder.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

await buildFinder({ quiet: true });
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/finder.json"), "utf8"));
const bundle = await esbuild.build({ entryPoints: [path.join(ROOT, "src/lib/finder/index.ts")], bundle: true, format: "esm", platform: "neutral", write: false, logLevel: "silent" });
const { createFinder, emptyState } = await import("data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].text).toString("base64"));
const bySlug = new Map(data.items.map((it) => [it.s, it]));

// ---------- What a good answer looks like ----------
const cards = (a) => a.groups.flatMap((g) => g.cards);
const raw = (c) => bySlug.get(c.slug);
const count = (a, test) => cards(a).filter((c) => test(raw(c))).length;
const mean = (list, f) => (list.length ? list.reduce((s, x) => s + f(x), 0) / list.length : 0);
const isCat = (...names) => (it) => names.includes(it.c);
const hasUse = (...ids) => (it) => ids.some((id) => (it.u[id] || 0) >= 2);
const hasPage = (...ids) => (it) => ids.some((id) => it.p[id]);
const blackWhite = (it) => it.x[1] < 3 && it.x[5] < 25;
const darkish = (it) => it.x[0] < 45 || it.m.darktag || it.y[0] < 38; // dark in its picture, described as dark, or dark in dark mode
const colourful = (it) => it.x[1] > 8 || it.x[5] > 30 || it.m.colourtag;
const real = (a) => cards(a).every((c) => bySlug.has(c.slug) && bySlug.get(c.slug).n === c.name);

/** At least `need` of the cards shown pass `test`, and there are at least `min` cards. */
const most = (label, test, { need = 0.67, min = 3 } = {}) => (a) => {
  const n = cards(a).length, ok = count(a, test);
  if (a.kind !== "results") return { pass: false, note: `said "${a.kind}" instead of giving results` };
  return { pass: n >= min && ok >= Math.ceil(n * need), note: `${ok} of ${n} ${label}` };
};
const both = (...checks) => (a, ctx) => { const r = checks.map((c) => c(a, ctx)); return { pass: r.every((x) => x.pass), note: r.map((x) => x.note).join("; ") }; };
const firstIs = (label, test) => (a) => ({ pass: cards(a).length > 0 && test(raw(cards(a)[0])), note: `first is ${cards(a)[0]?.name || "nothing"} (${label})` });
const grouped = (a) => {
  const ids = a.groups.map((g) => g.id).join(", ");
  const right = a.groups.every((g) => g.cards.every((c) => raw(c).sec === g.id));
  return { pass: ids === "menu, hero, features, prices, contact, footer" && right, note: right ? `groups: ${ids}` : "a card sits in the wrong group" };
};
const honestNo = (a) => ({ pass: a.kind === "closest" && !!a.question && a.question.options.length >= 3 && a.question.options.length <= 4 && cards(a).length > 0 && cards(a).length <= 6, note: a.kind === "closest" ? `said nothing fits, showed ${cards(a).length} closest, asked 1 question with ${a.question?.options.length} buttons` : `claimed a match (${a.kind})` });
const saysNothing = (a) => ({ pass: a.kind !== "results" && !!a.question, note: a.kind === "results" ? "claimed a match" : `no results claimed (${a.kind}), offered ${a.question?.options.length || 0} buttons` });

// ---------- The 30 requests. `after` marks a follow-up in the same conversation. ----------
const TESTS = [
  { type: "look", say: "I want to make my website black and white", check: both(most("are black and white", blackWhite, { need: 1, min: 6 }), (a) => ({ pass: new Set(cards(a).map((c) => c.category)).size >= 4, note: `${new Set(cards(a).map((c) => c.category)).size} different kinds` })) },
  { type: "follow-up", after: true, say: "darker", check: (a, ctx) => { const now = mean(cards(a), (c) => raw(c).x[0]), was = mean(ctx.before, (c) => raw(c).x[0]); return { pass: cards(a).length >= 3 && now < was - 15 && count(a, blackWhite) >= cards(a).length - 1, note: `brightness went from ${was.toFixed(0)} to ${now.toFixed(0)} out of 100, still black and white` }; } },
  { type: "follow-up", after: true, say: "only buttons", check: most("are buttons", isCat("Buttons"), { need: 1, min: 1 }) },
  { type: "look", say: "something colourful and playful", check: most("are colourful or playful", (it) => colourful(it) || it.m.playful, { need: 0.8, min: 5 }) },
  { type: "look + need", say: "dark hero section", check: both(most("are heroes", isCat("Heroes"), { need: 1, min: 5 }), most("are dark in their own picture", (it) => it.x[0] < 45, { need: 0.8 })) },
  { type: "need", say: "something to show my prices", check: most("are pricing sections", isCat("Pricing"), { need: 0.8, min: 5 }) },
  { type: "follow-up", after: true, say: "simpler", check: (a, ctx) => { const busy = (c) => raw(c).x[4]; const now = mean(cards(a), busy), was = mean(ctx.before, busy); return { pass: cards(a).length >= 2 && count(a, hasUse("prices")) === cards(a).length && now <= was, note: `all still about prices, busyness ${was.toFixed(1)} to ${now.toFixed(1)}` }; } },
  { type: "follow-up", after: true, say: "more like the 2nd one", check: (a, ctx) => { const base = raw(ctx.before[1]); const same = count(a, (it) => it.c === base.c || it.t.some((t) => base.t.includes(t))); return { pass: a.text.includes(base.n) && cards(a).length >= 3 && same >= cards(a).length - 1 && !cards(a).some((c) => c.slug === base.s), note: `picked ${base.n}; ${same} of ${cards(a).length} share its category or a tag` }; } },
  { type: "need", say: "A nice contact form", check: both(firstIs("a contact component", isCat("Contact")), most("are contact forms", hasUse("contact"), { need: 1, min: 3 })) },
  { type: "need", say: "what my customers say about us", check: most("are testimonials or ratings", isCat("Testimonials", "Ratings", "Marquees"), { need: 0.8, min: 4 }) },
  { type: "need", say: "Dashboard with charts", check: both(most("are dashboards or charts", isCat("Dashboards", "Charts", "Stats"), { need: 0.8, min: 5 }), firstIs("a dashboard that has charts", (it) => it.c === "Dashboards" && (it.u.charts || 0) >= 2)) },
  { type: "need", say: "where people can sign up for my newsletter", check: most("collect emails", hasUse("newsletter"), { need: 0.8, min: 4 }) },
  { type: "page type", say: "restaurant", check: most("are made for restaurants or food", hasPage("restaurant"), { need: 1, min: 2 }) },
  { type: "page type", say: "stuff for an online shop", check: most("are for shops", (it) => hasPage("shop")(it) || hasUse("shopping")(it), { need: 0.8, min: 4 }) },
  { type: "page type", say: "portfolio for a photographer", check: most("are portfolio or photo pieces", (it) => hasPage("portfolio")(it) || hasUse("gallery")(it), { need: 0.8, min: 4 }) },
  { type: "mix", say: "dark dashboard for a travel agency", check: both(most("are dashboards", isCat("Dashboards"), { need: 0.8, min: 3 }), firstIs("a travel dashboard", (it) => it.c === "Dashboards" && it.t.includes("travel"))) },
  { type: "mix", say: "colourful buttons", check: both(most("are buttons", isCat("Buttons"), { need: 1, min: 5 }), (a) => { const n = cards(a).slice(0, 3).filter((c) => colourful(raw(c))).length; return { pass: n >= 2, note: `${n} of the first 3 have real colour` }; }) },
  { type: "follow-up", after: true, say: "something else", check: (a, ctx) => { const repeat = cards(a).filter((c) => ctx.before.some((b) => b.slug === c.slug)).length; return { pass: cards(a).length >= 3 && repeat === 0 && count(a, isCat("Buttons")) === cards(a).length, note: `${cards(a).length} other buttons, ${repeat} repeated` }; } },
  { type: "typo", say: "pricng tabel", check: most("are pricing sections", isCat("Pricing"), { need: 0.8, min: 5 }) },
  { type: "typo + slang", say: "contct from pls", check: both(firstIs("a contact component", isCat("Contact")), most("are contact forms", hasUse("contact"), { need: 1, min: 3 })) },
  { type: "typo", say: "dashbord wiht chrats", check: most("are dashboards or charts", isCat("Dashboards", "Charts", "Stats"), { need: 0.8, min: 5 }) },
  { type: "slang + typo", say: "gimme sum cool buttns", check: most("are buttons", isCat("Buttons"), { need: 1, min: 6 }) },
  { type: "typo + slang", say: "testimonals n reviews", check: most("are testimonials or ratings", isCat("Testimonials", "Ratings", "Marquees"), { need: 0.8, min: 5 }) },
  { type: "slang + mix", say: "wanna show pics of my work, smth minimal", check: most("show photos or work", (it) => hasUse("gallery")(it) || hasPage("portfolio")(it), { need: 0.8, min: 4 }) },
  { type: "typo", say: "navagation bar thats sticky", check: both(most("are menus", isCat("Navigation", "Sidebars", "Docks"), { need: 0.8, min: 4 }), firstIs("a sticky menu", (it) => it.c === "Navigation" && (it.t.includes("sticky") || /sticky/i.test(it.d)))) },
  { type: "whole website", say: "I need a whole website for my bakery", check: grouped },
  { type: "follow-up", after: true, say: "make it playful", check: both(grouped, (a) => ({ pass: /playful/.test(a.text), note: "kept the six groups and said playful" })) },
  { type: "whole website", say: "build me a website for my startup", check: grouped },
  { type: "nothing fits", say: "a 3d car racing game with multiplayer", check: honestNo },
  { type: "nothing fits", say: "recipe for banana bread", check: saysNothing },
];

// ---------- Run ----------
let embed = null, modelNote = "";
try {
  const { loadEmbedder } = await import("./embed-finder.mjs");
  const run = await loadEmbedder();
  embed = async (text) => (await run([text]))[0];
  await embed("warm up");
} catch (e) { modelNote = `The model could not be loaded in Node (${String(e.message || e).split("\n")[0]}), so only the tags were tested.`; }

async function runMode(useModel) {
  const finder = createFinder(data);
  finder.ask("warm up", emptyState()); // the first call builds the typo fixer; a visitor pays this once, about 50 ms
  const rows = [];
  let state = emptyState(), before = [];
  for (const [i, t] of TESTS.entries()) {
    if (!t.after) { state = emptyState(); before = []; }
    let vec = null, embedMs = 0;
    if (useModel) { const t0 = performance.now(); vec = await embed(t.say); embedMs = performance.now() - t0; }
    const t0 = performance.now();
    const out = finder.ask(t.say, state, { vec, theme: "light" });
    const ms = performance.now() - t0;
    const verdict = t.check(out.answer, { before });
    if (!real(out.answer)) { verdict.pass = false; verdict.note = "showed a component that is not in the library"; }
    if (cards(out.answer).length > 6) { verdict.pass = false; verdict.note += "; more than 6 cards"; }
    rows.push({ n: i + 1, t, answer: out.answer, verdict, ms, embedMs });
    state = out.state; before = cards(out.answer);
  }
  return rows;
}

// Measured once by hand with headless Chrome against a local copy of the site served under a base path (31 December 2026).
// This script does not repeat that check, so the numbers below are a record, not a live result.
const BROWSER_NOTE = [
  "Checked separately in headless Chrome, with the real chat box, the bundled worker and the files in `public/model`, served from a local static server under a base path like GitHub Pages:",
  "",
  "- Nothing for the finder is downloaded until the chat is focused or opened.",
  "- The model loaded in about 0.9 seconds from the local server (on the live site add the time to download about 37 MB, once, then the browser keeps it).",
  "- The model reads a request in 14 to 38 ms. Scoring all components takes 1 to 12 ms.",
  "- From pressing Enter to the answer on screen: 330 to 550 ms. About 260 ms of that is a deliberate pause so Doodlino can be seen thinking.",
  "- Requests to other servers made by the finder: 0. Nothing typed was found in any request, in localStorage, in sessionStorage or in cookies.",
].join("\n");
const esc = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
function table(rows, withModel) {
  const head = `| # | Kind | Request | What it understood | Top results | Verdict | Why | ${withModel ? "Model ms | " : ""}Search ms |\n|---|---|---|---|---|---|---|${withModel ? "---|" : ""}---|`;
  const lines = rows.map((r) => {
    const groups = r.answer.groups;
    const names = groups.length > 1 ? groups.map((g) => `${g.label}: ${g.cards.map((c) => c.name).join(", ")}`).join("; ") : cards(r.answer).map((c) => c.name).join(", ");
    const fixed = r.answer.fixed.length ? ` (read ${r.answer.fixed.map(([a, b]) => `"${a}" as "${b}"`).join(", ")})` : "";
    const ask = r.answer.question ? ` Asks: "${r.answer.question.text}" [${r.answer.question.options.map((o) => o.label).join("] [")}]` : "";
    return `| ${r.n} | ${r.t.type} | ${r.t.after ? "↳ " : ""}${esc(r.t.say)} | ${esc(r.answer.text + fixed + ask)} | ${esc(names || "none")} | ${r.verdict.pass ? "PASS" : "FAIL"} | ${esc(r.verdict.note)} | ${withModel ? r.embedMs.toFixed(0) + " | " : ""}${r.ms.toFixed(1)} |`;
  });
  return head + "\n" + lines.join("\n");
}
const stats = (rows, key) => { const v = rows.map((r) => r[key]).sort((a, b) => a - b); return { median: v[Math.floor(v.length / 2)], max: v[v.length - 1] }; };

const tagsRows = await runMode(false);
const modelRows = embed && data.model ? await runMode(true) : null;
const passed = (rows) => rows.filter((r) => r.verdict.pass).length;
const tStats = stats(tagsRows, "ms");

const out = [];
out.push("# Chat finder test", "");
out.push(`30 everyday requests, typed the way people type them. Each one ran through the same search the site uses, against all ${data.items.length} components.`, "");
out.push("- **Tags only**: what visitors get before the small model has loaded, or if it never loads.");
out.push("- **Tags + model**: the same search with the model helping (" + (data.model ? `${data.model.id}, 8-bit, run here in Node from the same files the browser downloads` : "not available in this run") + ").", "");
out.push("A request passes when the results are what a person asking would expect: the check for each row is in the \"Why\" column, and the rules are in `scripts/test-finder.mjs`. Rows starting with ↳ are follow-ups in the same conversation as the row above.", "");
out.push("## Summary", "");
out.push(`| Mode | Passed | Typical search time | Slowest |\n|---|---|---|---|`);
out.push(`| Tags only | ${passed(tagsRows)} of ${tagsRows.length} | ${tStats.median.toFixed(1)} ms | ${tStats.max.toFixed(1)} ms |`);
if (modelRows) { const s = stats(modelRows, "ms"), e = stats(modelRows, "embedMs"); out.push(`| Tags + model | ${passed(modelRows)} of ${modelRows.length} | ${s.median.toFixed(1)} ms search + ${e.median.toFixed(0)} ms for the model to read the request | ${s.max.toFixed(1)} ms + ${e.max.toFixed(0)} ms |`); }
out.push("", modelNote || "Times are from this machine in Node. In a browser the model step is slower (see the note at the end), but every answer still lands well under 1 second once the model is loaded.", "");
const fails = [...tagsRows.filter((r) => !r.verdict.pass).map((r) => `- Tags only, #${r.n} "${r.t.say}": ${r.verdict.note}`), ...(modelRows || []).filter((r) => !r.verdict.pass).map((r) => `- Tags + model, #${r.n} "${r.t.say}": ${r.verdict.note}`)];
out.push("## What did not pass", "", fails.length ? fails.join("\n") : "Everything passed in both modes.", "");
out.push("## Tags only", "", table(tagsRows, false), "");
if (modelRows) out.push("## Tags + model", "", table(modelRows, true), "");
out.push("## In a real browser", "", BROWSER_NOTE, "");
out.push("## How to run it again", "", "```bash", "node scripts/test-finder.mjs", "```", "");
fs.writeFileSync(path.join(ROOT, "FINDER_TEST.md"), out.join("\n"));
console.log(`Finder test: tags only ${passed(tagsRows)}/${tagsRows.length}${modelRows ? `, tags + model ${passed(modelRows)}/${modelRows.length}` : ""}. Wrote FINDER_TEST.md.`);
for (const f of fails) console.log(f);
