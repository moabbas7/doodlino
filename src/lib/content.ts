// Server only: reads the content folder with fs while the site is built. Never import this from a client component.
import fs from "node:fs";
import path from "node:path";

export type PropRow = { name: string; description: string; type: string; default: string };
export type PropGroup = { component: string; rows: PropRow[]; note: string };
export type Meta = {
  slug: string;
  name: string;
  description: string;
  category: string;
  categorySlug: string;
  tags: string[];
  added: string;
  madeFor: string;
  reducedMotion: string;
  drawnWith: string;
  dependencies: string[];
  install: string;
  importLine?: string;
  files: { path: string; lang: string }[];
  props: PropGroup[];
  credits: string[];
  lines: number;
};

const cache = new Map<string, Meta | null>();

/** Everything we know about one component, or null when there is no such component. */
export function getMeta(slug: string): Meta | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  if (cache.has(slug)) return cache.get(slug)!;
  let meta: Meta | null = null;
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), "content", "components", slug, "meta.json"), "utf8"));
    meta = {
      ...raw,
      tags: raw.tags ?? [],
      dependencies: raw.dependencies ?? [],
      install: raw.install ?? "",
      files: raw.files ?? [],
      props: (raw.props ?? []).filter((g: PropGroup) => g.rows?.length),
      credits: (raw.credits ?? []).filter(Boolean),
      lines: raw.lines ?? 0,
    } as Meta;
  } catch { meta = null; }
  cache.set(slug, meta);
  return meta;
}

const pascal = (name: string) => {
  const id = name.replace(/[^A-Za-z0-9]+/g, " ").trim().split(/\s+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");
  return /^[A-Za-z]/.test(id) ? id : `Component${id}`;
};

/** The import line to show in step 3. Uses the one in meta.json when it is there. */
export function importLineOf(meta: Meta): string {
  if (meta.importLine) return meta.importLine;
  const file = meta.files[0]?.path ?? `components/ui/${meta.slug}.tsx`;
  return `import ${pascal(meta.name)} from "@/${file.replace(/\.[a-z]+$/i, "")}";`;
}
