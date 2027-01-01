export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "";
export const SITE_NAME = "Doodlino";
export const TAGLINE = "the cure for AI slop";

/** A file in /public, with the site's base path in front (plain <img>, <iframe> and fetch need this). */
export const asset = (p: string) => `${BASE}${p}`;
export const still = (slug: string, dark = false) => asset(`/stills/${slug}${dark ? "-dark" : ""}.webp`);
export const previewUrl = (slug: string, theme: "light" | "dark", card = false) =>
  asset(`/previews/${slug}/?theme=${theme}${card ? "&card=1" : ""}`);
/** The same sandbox rules the automatic test uses. No allow-same-origin: a preview cannot reach the site or the visitor's saved list. */
export const SANDBOX = "allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox";
