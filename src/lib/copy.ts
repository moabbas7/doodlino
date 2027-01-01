"use client";
import { asset } from "./site";

export type ComponentData = { prompt: string; files: { path: string; code: string; html: string | null; demo?: boolean }[] };
const cache = new Map<string, Promise<ComponentData>>();

/** The copy-prompt text and code for one component. Fetched once, then kept in memory. */
export function loadComponentData(slug: string): Promise<ComponentData> {
  let p = cache.get(slug);
  if (!p) {
    p = fetch(asset(`/data/c/${slug}.json`)).then((r) => { if (!r.ok) throw new Error("not found"); return r.json(); });
    p.catch(() => cache.delete(slug));
    cache.set(slug, p);
  }
  return p;
}
export const promptOf = (slug: string) => loadComponentData(slug).then((d) => d.prompt);
/** Only the component source: every component file, without the usage example. */
export const codeOf = (slug: string) => loadComponentData(slug).then((d) => {
  const files = d.files.filter((f) => !f.demo);
  return files.length === 1 ? files[0].code : files.map((f) => `// ${f.path}\n${f.code}`).join("\n");
});

/** Copies text that may still be loading. Safari needs the promise handed to the clipboard inside the click. */
export async function copyText(text: string | Promise<string>): Promise<boolean> {
  try {
    if (typeof text !== "string" && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": text.then((t) => new Blob([t], { type: "text/plain" })) })]);
        return true;
      } catch { /* fall through to writeText */ }
    }
    const value = await text;
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(value); return true; }
    const ta = document.createElement("textarea");
    ta.value = value; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch { return false; }
}
