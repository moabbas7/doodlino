// Runs before every build and dev start. Reads content/ and writes what the site needs:
//   src/data/generated/*.json   lists for the pages (only components that passed the test)
//   public/data/c/<slug>.json   the copy-prompt text and highlighted code, loaded on demand
//   public/data/search.json     the small list the search box uses
//   public/sitemap.xml, public/robots.txt, public/.nojekyll
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHighlighter } from "shiki";
import { SITE_URL } from "../site.config.mjs";
import { GROUPS, FALLBACK_GROUP, ICONS } from "../src/config/catalog.mjs";
import { slugify } from "./lib/parse.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONTENT = path.join(ROOT, "content/components");
const GEN = path.join(ROOT, "src/data/generated");
const PUB = path.join(ROOT, "public");

export function buildPrompt(meta, files, demo) {
  const out = [];
  out.push(`You are given a task to integrate an existing React component into the codebase: **${meta.name}** (from Doodlino).`, "");
  out.push("The codebase should support:", "- shadcn project structure", "- Tailwind CSS (v4)", "- TypeScript", "");
  out.push("If it doesn't, explain how to set the project up with the shadcn CLI, Tailwind and TypeScript first.", "");
  out.push("Determine the default path for components and styles. If it is not /components/ui, explain why that folder matters and create it.");
  out.push("The component uses the `cn` helper from `@/lib/utils` (clsx + tailwind-merge) and shadcn color tokens such as `bg-background` and `text-primary`.", "");
  if (meta.dependencies.length) out.push("Install the NPM dependencies:", "```bash", meta.install, "```", "");
  out.push("Copy-paste these files:", "");
  for (const f of files) out.push(f.path, "```" + f.lang, f.code.trimEnd(), "```", "");
  out.push("Usage example (demo.tsx):", "```tsx", demo.trimEnd(), "```", "");
  out.push("Implementation guidelines:", "1. Analyze the component structure and identify all required dependencies.", "2. Review the component's arguments and state.", "3. Identify any required context providers or hooks and install them.", "4. Questions to ask: what data or props will be passed, any state management requirements, any required assets (images, icons), expected responsive behavior, and the best place to use this component in the app.", "");
  out.push("Steps to integrate:", "0. Copy-paste all the code above into the correct directories.", "1. Install external dependencies.", "2. Fill image assets with Unsplash stock images you know exist.", "3. Use lucide-react icons for SVGs or logos if the component requires them.", "");
  return out.join("\n");
}

export function loadAll() {
  const status = fs.existsSync(path.join(ROOT, "content/status.json")) ? JSON.parse(fs.readFileSync(path.join(ROOT, "content/status.json"), "utf8")) : {};
  const slugs = fs.readdirSync(CONTENT).filter((s) => fs.existsSync(path.join(CONTENT, s, "meta.json"))).sort();
  const all = slugs.map((s) => JSON.parse(fs.readFileSync(path.join(CONTENT, s, "meta.json"), "utf8")));
  // Hidden: anything the browser test marked broken. Untested components are also hidden in a real build.
  const strict = process.env.NODE_ENV === "production" || process.env.STRICT === "1";
  const visible = all.filter((m) => (status[m.slug] ? status[m.slug].ok : !strict));
  return { all, visible, status };
}

export async function buildData({ quiet = false } = {}) {
  const { all, visible } = loadAll();
  fs.mkdirSync(GEN, { recursive: true });
  fs.rmSync(path.join(PUB, "data/c"), { recursive: true, force: true });
  fs.mkdirSync(path.join(PUB, "data/c"), { recursive: true });

  const latest = visible.map((m) => m.added).filter(Boolean).sort().at(-1) || "";
  // "New" is the source's own badge. If no component carries one, fall back to everything added on the latest date.
  const badged = visible.some((m) => m.isNew);
  const byName = [...visible].sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
  const items = byName.map((m) => ({
    slug: m.slug, name: m.name, description: m.description, category: m.category, categorySlug: m.categorySlug,
    tags: m.tags, added: m.added || "", isNew: badged ? !!m.isNew : !!latest && m.added === latest,
  }));

  const groupOf = (name) => GROUPS.find((g) => g.categories.includes(name))?.slug || FALLBACK_GROUP;
  const orderOf = (name) => { const i = GROUPS.flatMap((g) => g.categories).indexOf(name); return i < 0 ? 999 : i; };
  const loopsFile = path.join(ROOT, "content/loops.json");
  const loops = fs.existsSync(loopsFile) ? JSON.parse(fs.readFileSync(loopsFile, "utf8")) : {};
  const hasLoop = (slug) => ["", "-dark"].every((t) => [".webm", ".mp4"].every((e) => fs.existsSync(path.join(PUB, "loops", slug + t + e))));
  const cats = {};
  for (const it of items) (cats[it.category] ||= []).push(it);
  const categories = Object.entries(cats).map(([name, list]) => {
    const slug = slugify(name);
    // The picture is the component in the category's moving loop, when there is one; otherwise the newest.
    const loop = !!loops[slug] && list.some((i) => i.slug === loops[slug].slug) && hasLoop(slug);
    const cover = loop ? loops[slug].slug : [...list].sort((a, b) => (b.added || "").localeCompare(a.added || "") || a.name.localeCompare(b.name))[0].slug;
    // zoom: the loop is zoomed in on a small component, and has its own stills to match.
    const zoom = loop && !!loops[slug].zoom && ["", "-dark"].every((t) => fs.existsSync(path.join(PUB, "loops", slug + t + ".webp")));
    return { slug, name, count: list.length, group: groupOf(name), icon: ICONS[name] || "Shapes", cover, loop, zoom };
  }).sort((a, b) => orderOf(a.name) - orderOf(b.name) || a.name.localeCompare(b.name));
  const groups = GROUPS.map((g) => ({ slug: g.slug, name: g.name, count: categories.filter((c) => c.group === g.slug).length })).filter((g) => g.count);

  const totals = { components: items.length, categories: categories.length, new: items.filter((i) => i.isNew).length, latest, hidden: all.length - visible.length, noPackages: visible.filter((m) => !m.dependencies.length).length, twoPackages: visible.filter((m) => m.dependencies.every((d) => d === "motion" || d === "lucide-react")).length };
  fs.writeFileSync(path.join(GEN, "components.json"), JSON.stringify(items));
  fs.writeFileSync(path.join(GEN, "categories.json"), JSON.stringify(categories));
  fs.writeFileSync(path.join(GEN, "groups.json"), JSON.stringify(groups));
  fs.writeFileSync(path.join(GEN, "totals.json"), JSON.stringify(totals));
  fs.writeFileSync(path.join(PUB, "data/search.json"), JSON.stringify(items.map((i) => [i.slug, i.name, i.category, i.tags.join(" "), i.description])));

  const hl = await createHighlighter({ themes: ["github-light", "github-dark"], langs: ["tsx", "ts", "css", "bash"] });
  const color = (code, lang) => {
    if (code.length > 400_000) return null;
    return hl.codeToHtml(code, { lang: ["tsx", "ts", "css"].includes(lang) ? lang : "tsx", themes: { light: "github-light", dark: "github-dark" }, defaultColor: false });
  };
  for (const m of visible) {
    const dir = path.join(CONTENT, m.slug);
    const files = m.files.map((f) => ({ ...f, code: fs.readFileSync(path.join(dir, "files", f.path), "utf8") }));
    const demo = fs.readFileSync(path.join(dir, "demo.tsx"), "utf8");
    const data = {
      prompt: buildPrompt(m, files, demo),
      files: [...files.map((f) => ({ path: f.path, code: f.code, html: color(f.code, f.lang) })), { path: "demo.tsx", code: demo, html: color(demo, "tsx"), demo: true }],
    };
    fs.writeFileSync(path.join(PUB, "data/c", m.slug + ".json"), JSON.stringify(data));
  }

  const today = new Date().toISOString().slice(0, 10);
  const urls = ["/", "/components/", "/new/", "/categories/", "/guide/", "/about/", ...categories.map((c) => `/categories/${c.slug}/`), ...items.map((i) => `/components/${i.slug}/`)];
  const lastmod = (u) => { const m = u.match(/^\/components\/([^/]+)\/$/); const it = m && items.find((i) => i.slug === m[1]); return (it && it.added) || today; };
  fs.writeFileSync(path.join(PUB, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc><lastmod>${lastmod(u)}</lastmod></url>`).join("\n")}\n</urlset>\n`);
  fs.writeFileSync(path.join(PUB, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /previews/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  fs.writeFileSync(path.join(PUB, ".nojekyll"), "");
  if (!quiet) console.log(`Data: ${items.length} components in ${categories.length} categories (${totals.new} new, ${totals.hidden} hidden).`);
  return totals;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await buildData();
