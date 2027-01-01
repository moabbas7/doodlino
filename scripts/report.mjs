// Writes IMPORT_REPORT.md from content/: total, working, broken, fixes made, credits.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content/components");
const OWN_HOSTS = /pravatar\.cc|picsum\.photos|unsplash\.com|w3\.org|example\.(com|org)|\.example\b|googleapis\.com|gstatic\.com|localhost/;

export async function writeReport() {
  const status = fs.existsSync(path.join(ROOT, "content/status.json")) ? JSON.parse(fs.readFileSync(path.join(ROOT, "content/status.json"), "utf8")) : {};
  const last = fs.existsSync(path.join(ROOT, ".cache/import.json")) ? JSON.parse(fs.readFileSync(path.join(ROOT, ".cache/import.json"), "utf8")) : null;
  const slugs = fs.readdirSync(CONTENT).filter((s) => fs.existsSync(path.join(CONTENT, s, "meta.json"))).sort();
  const metas = slugs.map((s) => JSON.parse(fs.readFileSync(path.join(CONTENT, s, "meta.json"), "utf8")));
  const working = metas.filter((m) => status[m.slug]?.ok);
  const broken = metas.filter((m) => status[m.slug] && !status[m.slug].ok);
  const untested = metas.filter((m) => !status[m.slug]);
  const fixed = metas.filter((m) => m.fixes?.length);
  const credited = metas.filter((m) => m.credits?.length);

  const hints = [];
  for (const m of metas) {
    const found = new Set();
    const texts = [...m.files.map((f) => fs.readFileSync(path.join(CONTENT, m.slug, "files", f.path), "utf8")), fs.readFileSync(path.join(CONTENT, m.slug, "demo.tsx"), "utf8")];
    for (const t of texts) for (const u of t.match(/https?:\/\/[^\s"'`)\\<>]+/g) || []) { try { const h = new URL(u).host; if (!OWN_HOSTS.test(h)) found.add(u.replace(/[.,;]+$/, "").slice(0, 110)); } catch {} }
    const odd = m.files.map((f) => path.basename(f.path)).filter((n) => /\.tsx$/.test(n) && !n.startsWith(m.slug) && !["button.tsx", "badge.tsx", "spinner.tsx"].includes(n) && !f_isUtil(n, m));
    if (found.size || odd.length) hints.push({ slug: m.slug, name: m.name, links: [...found], odd });
  }
  function f_isUtil(n, m) { return m.files.some((f) => f.path.includes(`${m.slug}-utils/`) && f.path.endsWith(n)); }

  const L = [];
  L.push("# Import report", "", `Written by \`npm run import\` on ${new Date().toISOString().slice(0, 10)}.`, "");
  L.push("| | |", "|---|---|", `| Total components | ${metas.length} |`, `| Working (opened with no errors) | ${working.length} |`, `| Broken (hidden on the site) | ${broken.length} |`, `| Not tested yet | ${untested.length} |`, `| Components with a fix | ${fixed.length} |`, `| Components with a credit on their page | ${credited.length} |`, `| Categories | ${new Set(working.map((m) => m.category)).size} |`, "");
  if (last) L.push(`Last run: ${last.total} folders in source, ${last.added.length} added, ${last.updated.length} updated, ${last.unchanged} unchanged, ${Object.keys(last.failed).length} unreadable.`, "");

  L.push("## Broken components (hidden)", "");
  if (!broken.length) L.push("None.", "");
  else { L.push("| Component | Why |", "|---|---|"); for (const m of broken) L.push(`| ${m.name} (\`${m.slug}\`) | ${status[m.slug].errors.join("; ").replace(/\|/g, "\\|").slice(0, 300)} |`); L.push(""); }

  L.push("## Fixes made", "", "Only changes needed to make a component run. Looks and behaviour are untouched.", "");
  if (!fixed.length) L.push("None.", "");
  else { L.push("| Component | File | Fix |", "|---|---|---|"); for (const m of fixed) for (const f of m.fixes) L.push(`| ${m.name} (\`${m.slug}\`) | \`${f.file}\` | ${f.why}${f.skipped ? " (no longer needed, skipped)" : ""} |`); L.push(""); }

  L.push("## Credits", "", "Credits found in each component's page text. They are shown on the component page.", "");
  if (!credited.length) L.push("None of the page texts in the source contains a credit line.", "");
  else { L.push("| Component | Credit |", "|---|---|"); for (const m of credited) L.push(`| ${m.name} (\`${m.slug}\`) | ${m.credits.join("; ")} |`); L.push(""); }

  L.push("## Please check before publishing: possible outside sources", "", "These components have no credit in their page text, but their code links to another site or uses a file name that differs from the component name, which can mean the code was adapted from someone else's work. Nothing was added or removed; this list is only for your review.", "");
  if (!hints.length) L.push("None.", "");
  else { L.push("| Component | Links in the code | File names |", "|---|---|---|"); for (const h of hints) L.push(`| ${h.name} (\`${h.slug}\`) | ${h.links.join("<br>") || "-"} | ${h.odd.join(", ") || "-"} |`); L.push(""); }

  const warned = metas.filter((m) => status[m.slug]?.ok && status[m.slug].warnings?.length);
  L.push("## Working, with notes", "", "These run, but the test saw something worth knowing (for example a picture that did not load).", "");
  if (!warned.length) L.push("None.", "");
  else { L.push("| Component | Note |", "|---|---|"); for (const m of warned) L.push(`| \`${m.slug}\` | ${status[m.slug].warnings.slice(0, 3).join("; ").replace(/\|/g, "\\|").slice(0, 260)} |`); L.push(""); }

  if (last && (Object.keys(last.failed).length || Object.keys(last.warnings).length)) {
    L.push("## Source folders with problems", "");
    for (const [s, e] of Object.entries(last.failed)) L.push(`- \`${s}\`: could not be read (${e})`);
    for (const [s, w] of Object.entries(last.warnings)) L.push(`- \`${s}\`: ${w.join("; ")}`);
    L.push("");
  }
  fs.writeFileSync(path.join(ROOT, "IMPORT_REPORT.md"), L.join("\n"));
  console.log(`Report: IMPORT_REPORT.md (${working.length} working, ${broken.length} broken, ${untested.length} untested).`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await writeReport();
