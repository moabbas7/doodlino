// Turning text into plain comparable words. Shared by the build (to index components) and the browser (to read a request).
import { SLANG } from "./lexicon.mjs";

const SLANG_RE = SLANG.map(([from, to]) => /** @type {[RegExp, string]} */ ([new RegExp(from, "g"), to]));

/** Lower case, slang tidied, punctuation gone. @param {string} text */
export function tidy(text) {
  let s = String(text).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘`]/g, "'");
  for (const [re, to] of SLANG_RE) s = s.replace(re, to);
  return s.replace(/'(s|re|ve|ll|d|m|t)\b/g, "").replace(/[^a-z0-9#]+/g, " ").replace(/\s+/g, " ").trim();
}

const KEEP = new Set(["css", "faqs", "glass", "business", "address", "progress", "access", "less", "class", "boss", "chess", "this", "is", "us", "as", "has", "was", "its", "yes", "plus", "status", "focus", "canvas", "always", "news", "series", "analytics", "physics", "ios", "macos", "js", "bus", "gas", "lens", "atlas", "bonus", "minus", "chaos", "kudos", "thanks", "sms", "cms", "saas", "sass", "across", "glossy", "mass", "pass", "boss", "cross", "dress", "press", "express", "process", "success", "wireless", "endless", "seamless", "colourless"]);

/** A light stemmer: plurals and a few endings, so "prices", "price" and "priced" meet. @param {string} w */
export function stem(w) {
  if (w.length <= 3 || KEEP.has(w) || /^\d/.test(w)) return w;
  if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
  if (/(ches|shes|sses|xes|zes)$/.test(w)) return w.slice(0, -2);
  if (w.endsWith("s") && !/(ss|us|is)$/.test(w)) w = w.slice(0, -1);
  return w;
}

/** @param {string} text @returns {string[]} tidy words, stemmed */
export function words(text) {
  const t = tidy(text);
  return t ? t.split(" ").map(stem) : [];
}

/** @param {string} phrase a dictionary phrase, already lower case */
export const phraseKey = (phrase) => words(phrase).join(" ");
