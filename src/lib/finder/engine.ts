// The chat finder's brain. Pure TypeScript: no page, no network, no storage. It runs in the browser and in Node (the test).
// It only ever returns components that are in the data it was given, and every reason it writes comes from that data.
import { USES, PAGES, MOODS, LOOKS, COLOURS, SECTIONS, STOP, SOFT, FILLER } from "./lexicon.mjs";
import { tidy, stem, phraseKey } from "./words.mjs";
import { makeSpeller } from "./fuzzy";
import type { Answer, AskOptions, Card, FinderData, Group, Intent, Keyword, Option, RawItem, State, Theme } from "./types";

export const GREETING = "Hi, I'm Doodlino. What are you making?";
export const CHIPS = ["Black and white website", "Show my prices", "A nice contact form", "Dashboard with charts"];
export const MAX_CARDS = 6;
export const emptyState = (): State => ({ intent: null, shown: [], seen: [] });

type Kind = "use" | "page" | "mood" | "look" | "colour";
type Hit = { kind: Kind; id: string };
type Item = { raw: RawItem; slug: string; name: string; w: Map<number, number>; vec: Float32Array | null; tags: Set<string>; /** A fixed shuffle, so ties do not always fall to names starting with A. */ order: number };
type Parsed = Omit<Intent, "only" | "similar" | "beyond" | "vec"> & { fixed: [string, string][]; wholeWords: boolean };
type Scored = { item: Item; score: number; rel: number; look: number; cos: number };

const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (parts: string[]) => (parts.length < 2 ? parts.join("") : parts.slice(0, -1).join(", ") + (parts.some((p) => p.includes(" and ")) ? " plus " : " and ") + parts[parts.length - 1]);
const an = (phrase: string) => (/^[aeiou]/i.test(phrase) ? "an " : "a ") + phrase;
const byId = <T extends { id: string }>(arr: T[]) => new Map(arr.map((e) => [e.id, e]));
const USE = byId(USES), PAGE = byId(PAGES), MOOD = byId(MOODS), LOOK = byId(LOOKS);
const OPPOSITE: Record<string, string> = { dark: "light", light: "dark", bw: "colourful", colourful: "bw" };
const MAIN_CATS = new Set([...SECTIONS.flatMap((s) => s.cats), "Testimonials", "CTAs", "FAQs", "Stats", "Team", "About", "Blog", "Newsletter", "Buttons", "Cards", "Logo Clouds"]);

const ORDINALS: Record<string, number> = { first: 0, "1st": 0, "1": 0, second: 1, "2nd": 1, "2": 1, third: 2, "3rd": 2, "3": 2, fourth: 3, "4th": 3, "4": 3, fifth: 4, "5th": 4, "5": 4, sixth: 5, "6th": 5, "6": 5, last: -1 };
const ORD = "(first|1st|second|2nd|third|3rd|fourth|4th|fifth|5th|sixth|6th|last|[1-6])";
const RE_SIMILAR = [new RegExp(`\\b(?:like|similar to|same as|close to|such as)\\s+(?:the\\s+|number\\s+|no\\s+|# ?)?${ORD}\\b`), new RegExp(`\\b(?:the\\s+|number\\s+|# ?)${ORD}(?:\\s+(?:one|card|result|option))?\\b`)];
const RE_MORE = /^(?:(?:show|give|see|got|have|any)\s+)?(?:me\s+)?(?:some\s+|a few\s+|any\s+)?more(?:\s+of\s+(?:these|those|them|that|the same))?(?:\s+like\s+(?:this|that|these|those))?$|^(?:next|keep going|go on|again|others|other ones|any others|what else|anything else|more options)$/;
const RE_ELSE = /something else|something different|different ones?|none of (?:these|those|them)|not (?:these|those|quite|what i|right|it|really)|^nope\b|^no$|^nah\b|other options|try again|don t like|do not like|not a fan|meh/;
const RE_RESET = /^(?:start over|start again|reset|new search|clear|forget (?:it|that)|never mind|nevermind)$/;
const RE_ONLY = [/^(?:show me |show |give me |i )?(?:only|just)(?: want| need| show| the| give me| some)* (.+)$/, /^(.+) only$/, /^(?:nothing|no) (?:but|except) (.+)$/];
const RE_THANKS = /^(?:thanks|thank you|thx|ty|cheers|great|perfect|nice|cool|love it|awesome|ok|okay)(?: doodlino| a lot| so much| very much)?$/;
/** "darker", "simpler", "more colourful": each nudges one look or mood. */
const COMPARE: { re: RegExp; kind: "look" | "mood"; id: string; word: string; most: string }[] = [
  { kind: "look", id: "bw", word: "Less colour", most: "least colourful", re: /\b(less colou?r(?:ful|s)?|too colou?rful|too much colou?r|more (?:neutral|muted|monochrome|black and white|grey)|tone down the colou?rs?)\b/ },
  { kind: "look", id: "colourful", word: "More colour", most: "most colourful", re: /\b(more colou?r(?:ful|s)?|less (?:boring|plain|grey|dull|bland)|too (?:boring|plain|grey|dull|bland)|more vibrant|brighter colou?rs?|livelier|spice it up|jazz it up|more pop)\b/ },
  { kind: "look", id: "dark", word: "Darker", most: "darkest", re: /\b(darker|more dark|less (?:light|bright|white)|too (?:light|bright|white)|not dark enough|more black|even darker)\b/ },
  { kind: "look", id: "light", word: "Lighter", most: "lightest", re: /\b(lighter|brighter|more light|less dark|too dark|not (?:so|that|as) dark|more white)\b/ },
  { kind: "look", id: "minimal", word: "Simpler", most: "simplest", re: /\b(simpler|cleaner|plainer|more (?:minimal|simple|clean|plain|basic)|less (?:busy|cluttered|fancy|going on|stuff|noisy)|too (?:busy|much|cluttered|fancy|complicated|complex|noisy)|tone it down|calm it down|quieter)\b/ },
  { kind: "mood", id: "playful", word: "More playful", most: "most playful", re: /\b(more (?:playful|fun|cute|friendly|quirky)|funner|funnier|cuter|less serious|too serious|too corporate)\b/ },
  { kind: "mood", id: "serious", word: "More serious", most: "most serious", re: /\b(more (?:serious|professional|corporate|formal|grown up)|less (?:playful|silly|childish)|too (?:playful|silly|childish|cute))\b/ },
  { kind: "mood", id: "elegant", word: "Fancier", most: "fanciest", re: /\b(more (?:elegant|classy|premium|luxur\w+|fancy)|classier|fancier)\b/ },
  { kind: "mood", id: "bold", word: "Bolder", most: "boldest", re: /\b(bolder|more bold|louder|more dramatic|more striking)\b/ },
  { kind: "mood", id: "calm", word: "Calmer", most: "calmest", re: /\b(calmer|softer|more (?:calm|subtle|gentle|quiet))\b/ },
];
const RE_SITE = [
  /\b(?:whole|full|entire|complete)\s+(?:\w+\s+){0,2}(?:website|site|web page|homepage|landing page)\b/,
  /\b(?:make|making|build|building|create|creating|start|starting|launch|launching|need|want|design|designing|set up|setting up)\b.*\b(?:a|an|new|my own|our own|my first)\s+(?:\w+\s+){0,2}(?:website|site|homepage)\b/,
  /\b(?:website|site|homepage) for\b/,
  /\b(?:everything|all the parts|all i need|all the pieces|all the sections) for\b/,
];
const NEGATORS = new Set(["not", "no", "non", "without", "less", "isn", "aren", "never", "too"]);
const CONTEXT_END = new Set(["with", "that", "which", "but", "who", "where", "in", "on"]);
const EXTRA_WORDS = "darker lighter brighter simpler cleaner plainer bolder calmer softer fancier classier similar first second third fourth fifth sixth last only just more less else different something website homepage".split(" ");

function unpack(b64: string): Float32Array | null {
  try {
    const bin = atob(b64), out = new Float32Array(bin.length);
    let norm = 0;
    for (let i = 0; i < bin.length; i++) { const v = bin.charCodeAt(i); out[i] = v > 127 ? v - 256 : v; norm += out[i] * out[i]; }
    norm = Math.sqrt(norm) || 1;
    for (let i = 0; i < out.length; i++) out[i] /= norm;
    return out;
  } catch { return null; }
}
function dot(a: Float32Array, b: Float32Array): number {
  let s = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) s += a[i] * b[i];
  return s;
}

export type Finder = ReturnType<typeof createFinder>;

export function createFinder(data: FinderData) {
  const N = data.items.length;
  const vocab = new Map(data.vocab.map((w, i) => [w, i]));
  const idf = data.df.map((df) => Math.log(1 + N / Math.max(1, df)));
  const maxIdf = Math.log(1 + N);
  const items: Item[] = data.items.map((raw) => {
    const w = new Map<number, number>();
    for (let i = 0; i + 1 < raw.w.length; i += 2) w.set(raw.w[i], raw.w[i + 1]);
    let order = 7;
    for (let i = 0; i < raw.s.length; i++) order = (order * 31 + raw.s.charCodeAt(i) * (i + 3)) % 100003;
    return { raw, slug: raw.s, name: raw.n, w, vec: raw.e ? unpack(raw.e) : null, tags: new Set(raw.t), order };
  });
  const bySlug = new Map(items.map((it) => [it.slug, it]));
  /** Words that are in some component's name, tags or category, not just in a description. Only these get said back. */
  const named: boolean[] = [];
  for (const it of items) for (const [id, weight] of it.w) if (weight >= 3) named[id] = true;
  const hasVectors = items.some((it) => it.vec);

  // What people say -> what it means. Longest phrase wins.
  const phrases = new Map<string, Hit[]>();
  const phraseWords = new Set<string>();
  let longest = 1;
  const learn = (kind: Kind, id: string, say: string[]) => {
    for (const p of say) {
      const key = phraseKey(p).split(" ").filter((w, _, all) => all.length === 1 || !FILLER.has(w)).join(" ");
      if (!key) continue;
      const hits = phrases.get(key) || [];
      if (!hits.some((h) => h.kind === kind && h.id === id)) hits.push({ kind, id });
      phrases.set(key, hits);
      const parts = key.split(" ");
      longest = Math.max(longest, parts.length);
      parts.forEach((w) => phraseWords.add(w));
    }
  };
  for (const e of LOOKS) learn("look", e.id, e.say);
  for (const e of COLOURS) learn("colour", e.id, e.say);
  for (const e of MOODS) learn("mood", e.id, e.say);
  for (const e of USES) learn("use", e.id, e.say);
  for (const e of PAGES) learn("page", e.id, e.say);
  const spell = makeSpeller([...phraseWords, ...EXTRA_WORDS], data.vocab.filter((w, i) => data.df[i] >= 2), STOP);
  const isKnown = (raw: string, s: string) => raw.length < 4 || /\d/.test(raw) || STOP.has(raw) || STOP.has(s) || phraseWords.has(s) || vocab.has(s) || EXTRA_WORDS.includes(raw);

  // ---------- Reading a request ----------

  function read(text: string): Parsed {
    const clean = tidy(text);
    const fixed: [string, string][] = [];
    const raws: string[] = [], stems: string[] = [];
    for (const raw of clean ? clean.split(" ") : []) {
      if (FILLER.has(raw)) continue;
      const s = stem(raw);
      if (isKnown(raw, s)) { raws.push(raw); stems.push(s); continue; }
      const better = spell(s) || (s !== raw ? spell(raw) : null);
      if (better) { fixed.push([raw, better]); raws.push(better); stems.push(stem(better)); } else { raws.push(raw); stems.push(s); }
    }

    // "for my bakery": words that say who it is for, not what it is.
    const context = new Array<boolean>(raws.length).fill(false);
    for (let i = 0, on = false; i < raws.length; i++) {
      if (raws[i] === "for") { on = true; continue; }
      if (on && CONTEXT_END.has(raws[i])) on = false;
      context[i] = on;
    }

    const out: Parsed = { text, uses: [], pages: [], moods: [], colours: [], looks: {}, keywords: [], site: false, fixed, wholeWords: false };
    const taken = new Array<number>(raws.length).fill(0); // 0 free, 1 a one-word phrase, 2 part of a longer phrase
    const push = (arr: string[], id: string) => { if (!arr.includes(id)) arr.push(id); };
    for (let i = 0; i < stems.length;) {
      let matched = 0;
      for (let len = Math.min(longest, stems.length - i); len >= 1 && !matched; len--) {
        if (len === 1 && STOP.has(raws[i])) break;
        const hits = phrases.get(stems.slice(i, i + len).join(" "));
        if (!hits) continue;
        matched = len;
        const negated = NEGATORS.has(raws[i - 1]) || (NEGATORS.has(raws[i - 2]) && ["too", "so", "very", "that", "really"].includes(raws[i - 1]));
        for (const h of hits) {
          if (h.kind === "look") {
            const id = negated ? OPPOSITE[h.id] : h.id;
            if (id) { out.looks[id] = 1; if (OPPOSITE[id]) delete out.looks[OPPOSITE[id]]; }
          } else if (negated) { /* "no animation": nothing useful to search for */ }
          else if (h.kind === "colour") push(out.colours, h.id);
          else if (h.kind === "mood") push(out.moods, h.id);
          else if (h.kind === "use") push(out.uses, h.id);
          else push(out.pages, h.id);
        }
        for (let k = i; k < i + len; k++) taken[k] = len > 1 ? 2 : 1;
      }
      i += matched || 1;
    }
    for (let i = 0; i < stems.length; i++) {
      const s = stems[i];
      if (taken[i] === 2 || STOP.has(raws[i]) || STOP.has(s) || s.length < 2) continue;
      if (out.keywords.some((k) => k.word === s)) continue;
      let id = vocab.get(s) ?? -1;
      if (id < 0 && s.length >= 4) { // "booking" for "book", "photograph" for "photography"
        let best = -1;
        for (const [w, wid] of vocab) if (((w.startsWith(s) && w.length - s.length <= 4) || (s.startsWith(w) && w.length >= 5 && s.length - w.length <= 3)) && (best < 0 || data.df[wid] > data.df[best])) best = wid;
        id = best;
      }
      out.keywords.push({ word: s, id, known: id >= 0, soft: SOFT.has(s) || SOFT.has(raws[i]), context: context[i], concept: taken[i] === 1 });
    }
    out.wholeWords = /\b(?:whole|full|entire|complete|everything|all the)\b/.test(clean);
    out.site = RE_SITE.some((re) => re.test(clean)) || (/\b(?:website|site|homepage)$/.test(clean) && out.pages.length > 0 && !out.uses.length);
    if (out.site && out.uses.length && !out.wholeWords) out.site = false; // they named the parts they want
    return out;
  }

  // ---------- Scoring ----------

  function lookScore(it: Item, id: string, theme: Theme): number {
    const m = theme === "dark" ? it.raw.y : it.raw.x;
    if (id === "dark") return clamp(Math.max(clamp((62 - m[0]) / 45), theme === "light" ? 0.6 * clamp((62 - it.raw.y[0]) / 45) : 0) + (it.raw.m.darktag ? 0.25 : 0));
    if (id === "light") return clamp((m[0] - 45) / 45);
    if (id === "bw") return 1 - Math.max(clamp(m[1] / 10), 0.7 * clamp((m[5] - 8) / 40), it.raw.m.colourtag ? 0.3 : 0);
    if (id === "colourful") return clamp(Math.max(0.7 * clamp(m[1] / 30) + 0.3 * clamp(m[2] / 25), 0.85 * clamp(m[5] / 55)) + (it.raw.m.colourtag ? 0.25 : 0));
    if (id === "minimal") return 0.45 * clamp((m[3] - 60) / 38) + 0.35 * (1 - clamp(m[4] / 16)) + 0.2 * (1 - clamp(m[1] / 12));
    return 0;
  }
  const colourScore = (it: Item, c: string) => (it.raw.hu[c] ? 0.25 + 0.75 * clamp(it.raw.hu[c] / 12) : 0);
  function moodScore(it: Item, id: string, theme: Theme): number {
    const s = it.raw.m[id] || 0;
    if (id === "serious") return clamp((s ? 0.6 : 0.2) + 0.4 * lookScore(it, "bw", theme) - (it.raw.m.playful ? 0.5 : 0));
    return s >= 2 ? 1 : s === 1 ? 0.6 : 0;
  }
  const hasLook = (q: Intent) => Object.keys(q.looks).length + q.colours.length + q.moods.length > 0;
  function feel(it: Item, q: Intent, theme: Theme): number {
    let sum = 0, weight = 0;
    for (const [id, strength] of Object.entries(q.looks)) { sum += lookScore(it, id, theme) * strength; weight += strength; }
    for (const c of q.colours) { sum += colourScore(it, c); weight++; }
    for (const m of q.moods) { sum += moodScore(it, m, theme); weight++; }
    return weight ? sum / weight : 0;
  }
  const useScore = (s = 0) => (s >= 3 ? 1 : s === 2 ? 0.75 : s === 1 ? 0.3 : 0);
  const fieldScore = (w = 0) => (w >= 4 ? 1 : w === 3 ? 0.9 : w === 2 ? 0.6 : w === 1 ? 0.35 : 0);
  const keywordWeight = (k: Keyword) => (k.known ? 0.4 + 0.6 * (idf[k.id] / maxIdf) : 0);
  const hardKeywords = (q: Intent) => q.keywords.filter((k) => !k.concept && !k.soft);
  const hasSubject = (q: Intent) => q.uses.length + q.pages.length > 0 || hardKeywords(q).some((k) => k.known) || !!q.similar;

  function relevance(it: Item, q: Intent): number {
    let r = 0;
    q.uses.forEach((u, i) => { r += useScore(it.raw.u[u]) * (i ? 0.85 : 1); }); // "a dashboard with charts": the first thing named matters most
    for (const p of q.pages) r += 0.7 * (it.raw.p[p] >= 3 ? 1 : it.raw.p[p] === 2 ? 0.85 : it.raw.p[p] ? 0.5 : 0);
    for (const k of q.keywords) if (k.known) r += keywordWeight(k) * fieldScore(it.w.get(k.id)) * (k.concept ? 0.3 : 0.9) * (k.soft ? 0.3 : 1);
    return r;
  }
  function likeness(it: Item, base: Item): number {
    if (it === base) return 0;
    let shared = 0;
    for (const t of it.tags) if (base.tags.has(t)) shared++;
    const tags = shared / Math.max(1, it.tags.size + base.tags.size - shared);
    const cos = it.vec && base.vec ? clamp((dot(it.vec, base.vec) - 0.2) / 0.6) : tags;
    const sameLook = 1 - Math.abs(it.raw.x[0] - base.raw.x[0]) / 100;
    return 0.5 * cos + 0.25 * tags + (it.raw.c === base.raw.c ? 0.2 : 0) + 0.05 * sameLook;
  }

  /** Every component that fits the request at all, best first. */
  function rank(q: Intent, theme: Theme): Scored[] {
    const base = q.similar ? bySlug.get(q.similar) : undefined;
    const subject = hasSubject(q), looky = hasLook(q);
    let pool = items.map((item): Scored => {
      const cos = q.vec && item.vec ? dot(q.vec, item.vec) : 0;
      return { item, cos, rel: base ? likeness(item, base) : relevance(item, q), look: looky ? feel(item, q, theme) : 0, score: 0 };
    });
    if (base) pool = pool.filter((s) => s.item !== base && s.rel > 0.18);
    if (q.only.length) pool = pool.filter((s) => q.only.some((u) => (s.item.raw.u[u] || 0) >= 2));
    if (q.beyond) { const b = q.beyond; pool = pool.filter((s) => (LOOK.has(b.look) ? lookScore(s.item, b.look, theme) : moodScore(s.item, b.look, theme)) > b.score + 0.03); }
    if (subject) {
      const top = pool.reduce((m, s) => Math.max(m, s.rel), 0);
      const semantic = (s: Scored) => clamp((s.cos - 0.18) / 0.37);
      pool = pool.filter((s) => (s.rel > 0 && s.rel >= 0.5 * top) || (!base && !q.only.length && s.cos >= 0.5));
      for (const s of pool) s.score = (s.rel + (base ? 0 : 0.5 * semantic(s))) * (looky ? 0.7 + 0.3 * s.look : 1); // what it is comes first, how it looks decides between equals
    } else if (looky) {
      for (const s of pool) s.score = s.look * (0.7 + (MAIN_CATS.has(s.item.raw.c) ? 0.3 : 0.1)) + 0.25 * clamp((s.cos - 0.15) / 0.4);
      pool = pool.filter((s) => s.look > 0.15);
    } else {
      for (const s of pool) s.score = clamp((s.cos - 0.18) / 0.37);
      pool = pool.filter((s) => s.score > 0.1);
    }
    return pool.sort((a, b) => b.score - a.score || a.item.order - b.item.order);
  }

  /** 0 to 1: how much of what was asked the given component really covers. */
  function coverage(s: Scored, q: Intent, theme: Theme): number {
    let total = 0, got = 0;
    for (const u of q.uses) { total += 1; const v = s.item.raw.u[u] || 0; got += v >= 2 ? 1 : v ? 0.4 : 0; }
    for (const p of q.pages) { total += 0.5; got += s.item.raw.p[p] ? 0.5 : 0; }
    for (const id of Object.keys(q.looks)) { total += 0.4; got += lookScore(s.item, id, theme) >= 0.5 ? 0.4 : 0; }
    for (const c of q.colours) { total += 0.4; got += colourScore(s.item, c) > 0 ? 0.4 : 0; }
    for (const m of q.moods) { total += 0.4; got += moodScore(s.item, m, theme) >= 0.5 ? 0.4 : 0; }
    for (const k of q.keywords) {
      if (k.concept) continue;
      const weight = k.soft ? 0.15 : !k.known ? (k.context ? 0.3 : 0.6) : (0.5 + 0.5 * (idf[k.id] / maxIdf)) * (k.context ? 0.6 : 1);
      total += weight;
      if (k.known) { const f = s.item.w.get(k.id) || 0; got += weight * (f >= 2 ? 1 : f ? 0.6 : 0); }
    }
    return total ? got / total : 0;
  }

  // ---------- Saying it back ----------

  function describe(q: Intent): string {
    const uses = q.uses.map((u) => USE.get(u)?.label || u);
    const words = hardKeywords(q).filter((k) => k.known && named[k.id]).map((k) => `"${data.vocab[k.id]}"`);
    let what = uses.length ? list(uses) : words.length ? `something to do with ${list(words)}` : "something";
    if (uses.length && words.length) what += `, with ${list(words)}`;
    const feelings = [...Object.keys(q.looks).map((l) => LOOK.get(l)?.label || l), ...q.moods.map((m) => MOOD.get(m)?.label || m)];
    if (feelings.length) what += ` with ${an(list(feelings))} look`;
    if (q.colours.length) what += `${feelings.length ? " and" : " with"} some ${list(q.colours)} in it`;
    if (q.pages.length) what += ` for ${list(q.pages.map((p) => PAGE.get(p)?.label || p))}`;
    return what;
  }

  function lookFacts(it: Item, q: Intent, theme: Theme): string[] {
    const m = theme === "dark" ? it.raw.y : it.raw.x, out: string[] = [];
    for (const id of Object.keys(q.looks)) {
      if (id === "dark") out.push(m[0] < 38 ? "dark" : it.raw.m.darktag ? "described as dark" : theme === "light" && it.raw.y[0] < 38 ? "goes dark in dark mode" : "not very dark, to be honest");
      else if (id === "light") out.push(m[0] > 72 ? "light and bright" : "on the darker side");
      else if (id === "bw") { const s = lookScore(it, id, theme); out.push(s > 0.8 ? "black and white" : s > 0.4 ? "nearly black and white" : "has some colour"); }
      else if (id === "colourful") { const s = lookScore(it, id, theme); out.push(s > 0.5 ? `full of colour${it.raw.col.length ? ` (${it.raw.col.slice(0, 2).join(", ")})` : ""}` : s > 0.2 ? "a bit of colour" : "not much colour"); }
      else if (id === "minimal") { const s = lookScore(it, id, theme); out.push(s > 0.75 ? "clean and simple" : s > 0.5 ? "fairly simple" : "on the busy side"); }
    }
    for (const c of q.colours) out.push(it.raw.hu[c] ? `has ${c} in it` : `no ${c}, though`);
    for (const mood of q.moods) {
      const label = MOOD.get(mood)?.label || mood;
      if (moodScore(it, mood, theme) >= 0.5) out.push(`feels ${label}`);
    }
    return out;
  }
  function snippet(it: Item): string {
    let d = it.raw.d.split(/[.:;!?](?:\s|$)/)[0];
    if (d.length > 84) { d = d.slice(0, 84); d = d.slice(0, d.lastIndexOf(" ")).replace(/[,\s]+$/, "") + " …"; } else d += ".";
    return d.charAt(0).toLowerCase() + d.slice(1);
  }
  /** One plain line on why this component is in the answer. Only facts from its tags, picture and description. */
  function reason(it: Item, q: Intent, theme: Theme): string {
    const base = q.similar ? bySlug.get(q.similar) : undefined;
    if (base) {
      const shared = [...it.tags].filter((t) => base.tags.has(t)).slice(0, 2);
      const why = it.raw.c === base.raw.c ? `Also from ${it.raw.c}` : `From ${it.raw.c}`;
      return shared.length ? `${why}, and shares ${list(shared.map((t) => `"${t}"`))} with ${base.name}.` : `${why}: ${snippet(it)}`;
    }
    // What it is comes from its own category. What was asked for is only claimed where a tag says so.
    const exact = q.uses.find((u) => it.raw.u[u] === 3);
    const own = Object.entries(it.raw.u).sort((a, b) => b[1] - a[1])[0];
    const first = exact || (own && own[1] >= 3 ? own[0] : "");
    const kind = (first && USE.get(first)?.a) || `From ${it.raw.c}`;
    const facts: string[] = [];
    const tagged = q.uses.filter((u) => u !== first && (it.raw.u[u] || 0) >= 2).flatMap((u) => (USE.get(u)?.tags || []).filter((t) => it.tags.has(t)).slice(0, 1));
    if (tagged.length) facts.push(`tagged ${list([...new Set(tagged)].slice(0, 2).map((t) => `"${t}"`))}`);
    for (const p of q.pages) if (it.raw.p[p]) facts.push(it.raw.p[p] >= 2 ? `fits ${PAGE.get(p)?.label}` : `could suit ${PAGE.get(p)?.label}`);
    facts.push(...lookFacts(it, q, theme));
    const hits = hardKeywords(q).filter((k) => k.known && (it.w.get(k.id) || 0) >= 1 && !tagged.includes(data.vocab[k.id])).map((k) => `"${data.vocab[k.id]}"`).slice(0, 2);
    if (hits.length) facts.push(`mentions ${list(hits)}`);
    if (!facts.length) return `${kind}: ${snippet(it)}`;
    return `${kind}, ${facts.join(", ")}.`;
  }
  const card = (it: Item, q: Intent, theme: Theme): Card => ({ slug: it.slug, name: it.name, category: it.raw.c, reason: reason(it, q, theme) });

  // ---------- Putting an answer together ----------

  /** A whole website: one pick for each part, in page order. */
  function site(q: Intent, theme: Theme, skip: Set<string>): Group[] {
    const looky = hasLook(q), groups: Group[] = [];
    for (const sec of SECTIONS) {
      let best: Item | null = null, bestScore = -1;
      for (const it of items) {
        if (it.raw.sec !== sec.id || skip.has(it.slug)) continue;
        const cos = q.vec && it.vec ? clamp((dot(q.vec, it.vec) - 0.1) / 0.4) : 0;
        let s = 0.3 * cos + (looky ? feel(it, q, theme) : 0);
        for (const p of q.pages) s += it.raw.p[p] >= 2 ? 0.8 : it.raw.p[p] ? 0.3 : 0;
        for (const k of q.keywords) if (k.known && !k.soft) s += 0.3 * fieldScore(it.w.get(k.id));
        if (s > bestScore || (s === bestScore && best && it.order < best.order)) { best = it; bestScore = s; }
      }
      if (best) groups.push({ id: sec.id, label: sec.label, cards: [card(best, q, theme)] });
    }
    return groups;
  }

  function pick(ranked: Scored[], q: Intent, skip: Set<string>, max: number): Scored[] {
    const spread = !hasSubject(q); // a look on its own: show a mix, not six heroes
    const out: Scored[] = [], perCat = new Map<string, number>();
    for (const round of [1, 2, 99]) {
      for (const s of ranked) {
        if (out.length >= max) break;
        if (skip.has(s.item.slug) || out.includes(s)) continue;
        const n = perCat.get(s.item.raw.c) || 0;
        if (spread && n >= round) continue;
        out.push(s); perCat.set(s.item.raw.c, n + 1);
      }
      if (!spread || out.length >= max) break;
    }
    return spread ? out.sort((a, b) => b.score - a.score) : out;
  }

  const flat = (cards: Card[]): Group[] => (cards.length ? [{ id: "all", label: "", cards }] : []);
  const blank = (q: Parsed | null): Pick<Answer, "fixed" | "usedModel" | "confidence"> => ({ fixed: q?.fixed || [], usedModel: false, confidence: 0 });
  const chipOptions = (): Option[] => CHIPS.map((c) => ({ label: c, send: c }));

  function closestOptions(q: Intent, near: Scored[]): Option[] {
    const out: Option[] = [];
    const add = (id: string) => { const u = USE.get(id); if (u && out.length < 3 && !out.some((o) => o.send === u.say[0])) out.push({ label: cap(u.label), send: u.say[0] }); };
    q.uses.forEach(add);
    for (const s of near) { const own = Object.entries(s.item.raw.u).sort((a, b) => b[1] - a[1])[0]; if (own && own[1] >= 3) add(own[0]); }
    out.push({ label: "A whole website", send: "A whole website" });
    return out;
  }

  /**
   * One turn of the conversation. Give it what was typed and the state from the turn before; it gives back the answer and the new state.
   * `vec` is the model's vector for the text, when the model has loaded. Without it the tags do the work alone.
   */
  function ask(text: string, state: State, options: AskOptions = {}): { answer: Answer; state: State } {
    const theme: Theme = options.theme || "light";
    const vec = options.vec || null;
    const clean = tidy(text);
    const prev = state.intent;
    const done = (answer: Answer, intent: Intent | null, seen: string[]): { answer: Answer; state: State } => {
      const shown = answer.groups.flatMap((g) => g.cards.map((c) => c.slug));
      return { answer, state: { intent, shown, seen: [...new Set([...seen, ...shown])] } };
    };
    const fresh = (p: Parsed): Intent => ({ text: p.text, uses: p.uses, pages: p.pages, moods: p.moods, colours: p.colours, looks: p.looks, keywords: p.keywords, site: p.site, only: [], similar: null, beyond: null, vec });
    /** Runs a ranking and writes the answer for it. */
    const respond = (q: Intent, sentence: string, seen: string[], opts: { parsed?: Parsed; judge?: boolean; empty?: string } = {}): { answer: Answer; state: State } => {
      const skip = new Set(seen);
      const usedModel = !!q.vec && hasVectors && !q.similar;
      const fixed = opts.parsed?.fixed || [];
      if (q.site) {
        const groups = site(q, theme, skip);
        if (!groups.length) return done({ kind: "chat", text: opts.empty || "That's every part I have for that.", groups: [], pose: "none", confidence: 0, fixed, usedModel }, q, seen);
        return done({ kind: "results", text: sentence, groups, pose: "found", confidence: 1, fixed, usedModel }, q, seen);
      }
      const ranked = rank(q, theme);
      const chosen = pick(ranked, q, skip, MAX_CARDS);
      if (!chosen.length) {
        const nothing = opts.empty || (seen.length ? "That's everything I have for that one." : "I've got nothing for that, sorry.");
        return done({ kind: "chat", text: nothing, groups: [], question: seen.length ? undefined : { text: "Want to try one of these?", options: chipOptions() }, pose: "none", confidence: 0, fixed, usedModel }, q, seen);
      }
      let confidence = 1;
      if (opts.judge) {
        const cover = Math.max(...chosen.slice(0, 3).map((s) => coverage(s, q, theme)));
        const topCos = usedModel ? Math.max(...chosen.slice(0, 3).map((s) => s.cos)) : 0;
        confidence = Math.max(cover, usedModel ? 0.9 * clamp((topCos - 0.3) / 0.25) : 0);
        if (hardKeywords(q).filter((k) => !k.known && !k.context).length >= 2 && cover < 0.5) confidence = Math.min(confidence, 0.45); // two or more words it has never heard of
      }
      if (confidence < 0.2 && !q.uses.length && !q.pages.length) {
        return done({ kind: "chat", text: "I only know parts for websites and apps, and nothing I have fits that.", groups: [], question: { text: "Want to try one of these instead?", options: chipOptions() }, pose: "none", confidence, fixed, usedModel }, null, []);
      }
      if (confidence < 0.5) {
        const near = chosen.slice(0, 3);
        return done({ kind: "closest", text: "I don't have anything that really fits that, so here are the closest I've got.", groups: flat(near.map((s) => card(s.item, q, theme))), question: { text: "Which of these is nearer to what you need?", options: closestOptions(q, near) }, pose: "none", confidence, fixed, usedModel }, q, seen);
      }
      let line = sentence;
      if (opts.judge && hasLook(q) && hasSubject(q)) {
        const top = chosen.slice(0, 3);
        const weak = Object.keys(q.looks).find((id) => top.every((s) => lookScore(s.item, id, theme) < 0.4)) || q.moods.find((id) => top.every((s) => moodScore(s.item, id, theme) < 0.4));
        const noColour = q.colours.find((c) => top.every((s) => !s.item.raw.hu[c]));
        if (weak) line = line.replace(/\.$/, `, though none of mine are very ${LOOK.get(weak)?.label || MOOD.get(weak)?.label}.`);
        else if (noColour) line = line.replace(/\.$/, `, though none of mine have much ${noColour}.`);
      }
      return done({ kind: "results", text: line, groups: flat(chosen.map((s) => card(s.item, q, theme))), pose: "found", confidence, fixed, usedModel }, q, seen);
    };

    if (!clean) return done({ kind: "chat", text: "Type a few words about what you're making and I'll find the parts.", groups: [], question: { text: "Or pick one of these:", options: chipOptions() }, pose: "hello", ...blank(null) }, prev, state.seen);

    // ----- Follow-ups: only when there is something to follow up on -----
    if (prev) {
      if (RE_RESET.test(clean)) return { answer: { kind: "chat", text: "Clean slate. What are you making?", groups: [], question: { text: "Some ideas:", options: chipOptions() }, pose: "hello", ...blank(null) }, state: emptyState() };
      if (RE_THANKS.test(clean)) return { answer: { kind: "chat", text: "Any time. Tell me if you need anything else.", groups: [], pose: "hello", ...blank(null) }, state };
      if (RE_MORE.test(clean)) return respond(prev, prev.site ? "Here's another pick for each part." : "Here are some more.", state.seen);
      const parsed = read(text);
      const newSubject = parsed.uses.length + parsed.pages.length > 0 || parsed.site;

      // "more like the 2nd one", "similar to Glow Pill Navbar"
      let target = "";
      if (/\b(?:like|similar|same|close to|more|love|prefer|such as)\b/.test(clean)) {
        for (const re of RE_SIMILAR) { const m = clean.match(re); if (m && !target) { const n = ORDINALS[m[1]]; target = (n < 0 ? state.shown[state.shown.length - 1] : state.shown[n]) || ""; } }
        if (!target) target = state.shown.find((slug) => { const name = tidy(bySlug.get(slug)?.name || ""); return name && clean.includes(name); }) || "";
      }
      if (!target && state.shown.length && RE_SIMILAR[0].test(clean)) {
        return { answer: { kind: "chat", text: state.shown.length > 1 ? `I only showed ${state.shown.length} just now, so give me a number from 1 to ${state.shown.length}.` : "I only showed one just now. Say \"more like the 1st one\" and I'll find its cousins.", groups: [], pose: "none", ...blank(parsed) }, state };
      }
      if (target && bySlug.has(target)) {
        const q: Intent = { ...prev, uses: [], pages: [], keywords: [], site: false, only: [], beyond: null, similar: target, vec: null, looks: { ...prev.looks }, text };
        for (const c of COMPARE) if (c.re.test(clean)) { if (c.kind === "look") { q.looks[c.id] = 1; if (OPPOSITE[c.id]) delete q.looks[OPPOSITE[c.id]]; } else if (!q.moods.includes(c.id)) q.moods = [...q.moods, c.id]; }
        return respond(q, `More like ${bySlug.get(target)!.name}, coming up.`, [target], { empty: `Nothing else of mine is much like ${bySlug.get(target)!.name}.` });
      }

      if (RE_ELSE.test(clean) && !newSubject) return respond(prev, "Fair enough, here are some different ones.", state.seen, { empty: "That's everything I have for that one, so tell me a bit more about what you're making." });

      // "darker", "simpler", "more colourful"
      const nudges = COMPARE.filter((c) => c.re.test(clean));
      if (nudges.length && !newSubject) {
        const c = nudges[0];
        const q: Intent = { ...prev, looks: { ...prev.looks }, moods: [...prev.moods], beyond: null, text };
        const scoreOf = (it: Item) => (c.kind === "look" ? lookScore(it, c.id, theme) : moodScore(it, c.id, theme));
        if (c.kind === "look") { q.looks[c.id] = (q.looks[c.id] || 0) + 1; if (OPPOSITE[c.id]) delete q.looks[OPPOSITE[c.id]]; }
        else { if (!q.moods.includes(c.id)) q.moods.push(c.id); if (c.id === "serious") q.moods = q.moods.filter((m) => m !== "playful"); if (c.id === "playful") q.moods = q.moods.filter((m) => m !== "serious"); }
        const before = state.shown.map((s) => bySlug.get(s)).filter((it): it is Item => !!it).map(scoreOf);
        const average = before.length ? before.reduce((a, b) => a + b, 0) / before.length : 0;
        if (q.site) return respond(q, `${c.word} it is, part by part.`, []);
        const stricter: Intent = { ...q, beyond: { look: c.id, score: average } };
        if (pick(rank(stricter, theme), stricter, new Set(), 1).length) return respond(stricter, `${c.word} it is.`, []);
        return respond(q, `Those were already about the ${c.most} I have, so here is the ${c.most} of the bunch first.`, []);
      }

      // "only buttons", "just the dark ones"
      for (const re of RE_ONLY) {
        const m = clean.match(re);
        if (!m) continue;
        const rest = read(m[1]);
        if (rest.uses.length) {
          const q: Intent = { ...prev, text, uses: rest.uses, only: rest.uses, keywords: [], site: false, similar: null, beyond: null, vec, looks: { ...prev.looks, ...rest.looks }, moods: [...new Set([...prev.moods, ...rest.moods])], colours: [...new Set([...prev.colours, ...rest.colours])] };
          for (const id of Object.keys(rest.looks)) if (OPPOSITE[id]) delete q.looks[OPPOSITE[id]];
          const names = list(rest.uses.map((u) => (USE.get(u)?.cats?.[0] || USE.get(u)?.say[0] || u).toLowerCase()));
          const feelings = [...Object.keys(q.looks).map((l) => LOOK.get(l)?.label || l), ...q.moods.map((m) => MOOD.get(m)?.label || m)];
          return respond(q, `Only ${names} now${feelings.length ? `, still with ${an(list(feelings))} look` : ""}.`, [], { parsed: rest, empty: `I don't have ${names} like that.` });
        }
        break;
      }

      // "black and white", "make it playful": a look on its own changes the look of what was asked before
      const lookOnly = !newSubject && hasLook({ ...fresh(parsed) }) && !hardKeywords(fresh(parsed)).some((k) => k.known);
      if (lookOnly) {
        const q: Intent = { ...prev, text, beyond: null, looks: { ...prev.looks, ...parsed.looks }, moods: [...new Set([...prev.moods, ...parsed.moods])], colours: [...new Set([...prev.colours, ...parsed.colours])] };
        for (const id of Object.keys(parsed.looks)) if (OPPOSITE[id]) delete q.looks[OPPOSITE[id]];
        if (parsed.moods.includes("serious")) q.moods = q.moods.filter((m) => m !== "playful");
        if (parsed.moods.includes("playful")) q.moods = q.moods.filter((m) => m !== "serious");
        const sentence = q.site ? `A whole website with ${an(list([...Object.keys(q.looks).map((l) => LOOK.get(l)?.label || l), ...q.moods.map((m) => MOOD.get(m)?.label || m)]))} look, part by part.` : q.similar ? `Like ${bySlug.get(q.similar)?.name}, but ${list(Object.keys(parsed.looks).map((l) => LOOK.get(l)?.label || l).concat(parsed.moods))}.` : `Now ${describe(q)}.`;
        return respond(q, sentence, [], { parsed });
      }
    }

    // ----- A new request -----
    const parsed = read(text);
    const q = fresh(parsed);
    const nothingToGoOn = !hasSubject(q) && !hasLook(q) && !q.site && !q.keywords.length;
    if (nothingToGoOn) {
      if (RE_THANKS.test(clean)) return { answer: { kind: "chat", text: "Any time. Tell me what you're making and I'll find the parts.", groups: [], pose: "hello", ...blank(parsed) }, state };
      return done({ kind: "chat", text: "Tell me what you're making, like a shop, a portfolio or a sign in page, and I'll dig out the parts.", groups: [], question: { text: "Or start with one of these:", options: chipOptions() }, pose: "hello", ...blank(parsed) }, prev, state.seen);
    }
    if (q.site) {
      const who = q.pages.length ? ` for ${list(q.pages.map((p) => PAGE.get(p)?.label || p))}` : "";
      const feelings = [...Object.keys(q.looks).map((l) => LOOK.get(l)?.label || l), ...q.moods.map((m) => MOOD.get(m)?.label || m)];
      return respond(q, `A whole website${who}${feelings.length ? ` with ${an(list(feelings))} look` : ""}: here's one pick for each part.`, [], { parsed });
    }
    return respond(q, `You're looking for ${describe(q)}.`, [], { parsed, judge: true });
  }

  return { ask, read, size: N, hasVectors, model: data.model };
}
