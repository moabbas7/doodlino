// Turns one source folder (prompt.md + about.json) into plain data.
// Everything in ./source is treated as content only.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const KNOWN_DETAILS = ["Added", "Category", "Made for", "Price", "Code", "Dependencies", "Reduced motion", "Drawn with"];
const CREDIT_WORDS = /\b(credits?|adapted from|inspired by|based on|original(ly)? by|designed by|courtesy of|licen[cs]ed? under)\b/i;

export const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function parseSource(dir) {
  const slug = path.basename(dir);
  const promptRaw = fs.readFileSync(path.join(dir, "prompt.md"), "utf8");
  const about = JSON.parse(fs.readFileSync(path.join(dir, "about.json"), "utf8"));
  const hash = crypto.createHash("sha1").update(promptRaw).update(JSON.stringify(about)).digest("hex").slice(0, 12);
  const warnings = [];

  // ---- prompt.md: packages, files, usage example ----
  const install = (promptRaw.match(/Install the NPM dependencies:\n```bash\n([^\n]*)\n```/) || [])[1] || "";
  const dependencies = install.replace(/^npm i(nstall)?\s*/, "").split(/\s+/).filter(Boolean);

  const start = promptRaw.indexOf("Copy-paste these files:");
  const end = promptRaw.lastIndexOf("\n```\n\nImplementation guidelines:");
  if (start < 0 || end < 0) throw new Error("prompt.md has an unexpected shape");
  const body = promptRaw.slice(start, end + 4);
  const head = /^(components\/ui\/[^\n`]+|Usage example \(demo\.tsx\):)\n```(\w+)\n/gm;
  const marks = [...body.matchAll(head)];
  const files = [];
  let demo = "";
  marks.forEach((m, i) => {
    const from = m.index + m[0].length;
    const to = i + 1 < marks.length ? marks[i + 1].index : body.length;
    const chunk = body.slice(from, to);
    const code = chunk.slice(0, chunk.lastIndexOf("\n```")) + "\n";
    if (m[1].startsWith("Usage example")) demo = code;
    else files.push({ path: m[1].trim(), lang: m[2], code });
  });
  if (!files.length) throw new Error("no component files found");
  if (!demo) throw new Error("no usage example found");

  // ---- about.json: name, description, category, pageText ----
  const text = about.pageText || "";
  const upto = (s, marker) => { const i = s.indexOf(marker); return i < 0 ? s : s.slice(0, i); };
  const headText = upto(text, "\nCopy prompt\n");
  const tags = [...new Set((headText.match(/^#[\w-]+$/gm) || []).map((t) => t.slice(1).toLowerCase()))];
  const description = (about.description || "").replace(/\s*Free React and Tailwind CSS code\.?\s*$/i, "").trim()
    || (headText.split("\n").filter(Boolean)[4] || "");

  const mid = text.slice(text.indexOf("\nDetails\n") + 1);
  const moreAt = mid.indexOf("\nMore " + (about.category || "") + "\n");
  const prevAt = mid.search(/\nPrevious\n|\nNext\n/);
  const tailAt = moreAt >= 0 ? moreAt : prevAt;
  const section = tailAt < 0 ? mid : mid.slice(0, tailAt);
  const propsAt = section.indexOf("\nProps\n");
  const detailLines = (propsAt < 0 ? section : section.slice(0, propsAt)).split("\n").filter(Boolean).slice(1);
  const details = {};
  const loose = [];
  for (let i = 0; i < detailLines.length; ) {
    const k = detailLines[i];
    if (KNOWN_DETAILS.includes(k) || (i + 1 < detailLines.length && k.length < 30 && !/[.!?]$/.test(k))) { details[k] = detailLines[i + 1] ?? ""; i += 2; }
    else { loose.push(k); i += 1; }
  }

  // ---- props table (one group per exported component) ----
  const propGroups = [];
  let propsCount = null;
  if (propsAt >= 0) {
    let block = section.slice(propsAt + "\nProps\n".length);
    const cm = block.match(/^,\n(\d+)\n/);
    if (cm) { propsCount = Number(cm[1]); block = block.slice(cm[0].length); }
    let group = { component: "", rows: [], note: "" };
    let cur = null;
    const flushNote = () => { if (cur) { group.note = [group.note, cur.name, ...cur.description].filter(Boolean).join(" "); cur = null; } };
    const closeGroup = () => { flushNote(); if (group.rows.length || group.note) propGroups.push(group); };
    for (const line of block.split("\n")) {
      if (/^<[\w.]+>$/.test(line)) { closeGroup(); group = { component: line.slice(1, -1), rows: [], note: "" }; }
      else if (line === "Name\tType\tDefault") flushNote();
      else if (line.startsWith("\t")) {
        const [, type = "", def = ""] = line.split("\t");
        if (cur) { group.rows.push({ name: cur.name, description: cur.description.join(" ").trim(), type, default: def }); cur = null; }
      } else if (line.includes("\t")) {
        flushNote();
        const [name, type = "", def = ""] = line.split("\t");
        group.rows.push({ name, description: "", type, default: def });
      } else if (line.trim()) {
        if (!cur) cur = { name: line.trim(), description: [] };
        else cur.description.push(line.trim());
      }
    }
    closeGroup();
    const total = propGroups.reduce((n, g) => n + g.rows.length, 0);
    if (propsCount !== null && propsCount !== total) warnings.push(`props: page says ${propsCount}, parsed ${total}`);
  }

  // ---- credits: anything on the page that names someone else's work ----
  const credits = [];
  for (const [k, v] of Object.entries(details)) if (!KNOWN_DETAILS.includes(k)) credits.push(`${k}: ${v}`);
  for (const l of loose) if (CREDIT_WORDS.test(l)) credits.push(l);
  const creditHead = section.match(/\n(Credits?|Attribution|Source)\n([^\n]+(?:\n[^\n]+)?)/);
  if (creditHead) credits.push(creditHead[2].trim());

  // The import line shown on the page, e.g. import PulseMetricStats from "@/components/ui/pulse-metric-stats";
  const importLine = (text.match(/\n(import [^\n]+ from "@\/components\/ui\/[^"\n]+";?)\n/) || [])[1] || "";

  const category = about.category || details.Category || "Other";
  const added = details.Added ? new Date(details.Added + " UTC").toISOString().slice(0, 10) : null;
  // The source page shows a "New" badge right after the title on its newest components.
  const lines = text.split("\n").map((l) => l.trim());
  let at = lines.indexOf(about.name || ""); while (at >= 0 && lines[at + 1] === about.name) at++;
  const isNew = at >= 0 && lines[at + 1] === "New";

  return {
    slug, hash, warnings,
    meta: {
      slug,
      name: about.name || slug,
      description,
      category,
      categorySlug: slugify(category),
      tags,
      added,
      isNew,
      madeFor: details["Made for"] || "",
      reducedMotion: details["Reduced motion"] || "",
      drawnWith: details["Drawn with"] || "",
      dependencies,
      importLine,
      install: dependencies.length ? `npm i ${dependencies.join(" ")}` : "",
      files: files.map((f) => ({ path: f.path, lang: f.lang })),
      props: propGroups,
      credits: [...new Set(credits)],
      sourceHash: hash,
    },
    files, demo,
  };
}
