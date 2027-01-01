// Shapes shared by the finder's engine and its chat box.

/** One component as scripts/build-finder.mjs writes it into public/data/finder.json. */
export type RawItem = {
  s: string; n: string; d: string; c: string; t: string[];
  /** use, page type and mood tags with a strength: 3 exactly this, 2 close, 1 a hint. */
  u: Record<string, number>; p: Record<string, number>; m: Record<string, number>;
  lk: string[]; col: string[]; hu: Record<string, number>; sec?: string;
  /** Measured in the light and the dark picture: [brightness, coloured pixels %, colour strength, empty space %, busyness]. */
  x: number[]; y: number[]; est?: number;
  /** Search index row: word id, weight, word id, weight ... */
  w: number[];
  /** The model's vector, 8-bit, base64. Missing when the model step has not run. */
  e?: string;
};
export type FinderData = { v: number; model: { id: string; dtype: string; dim: number } | null; vocab: string[]; df: number[]; items: RawItem[] };

export type Theme = "light" | "dark";
export type Card = { slug: string; name: string; category: string; reason: string };
export type Group = { id: string; label: string; cards: Card[] };
export type Option = { label: string; send: string };
export type Answer = {
  /** results: good matches. closest: nothing fits well, these are the nearest. chat: no cards, just words. */
  kind: "results" | "closest" | "chat";
  /** The one sentence Doodlino says. */
  text: string;
  groups: Group[];
  question?: { text: string; options: Option[] };
  pose: "hello" | "found" | "none";
  /** 0 to 1: how sure the finder is that the top result fits. */
  confidence: number;
  /** Words it corrected, for example pricng -> pricing. */
  fixed: [string, string][];
  /** True when the model's vector for the request took part in the ranking. */
  usedModel: boolean;
};

export type Keyword = { word: string; id: number; known: boolean; soft: boolean; context: boolean; concept: boolean };
export type Intent = {
  text: string;
  uses: string[]; pages: string[]; moods: string[]; colours: string[];
  /** Look id -> how strongly it was asked for (1 normal, 2 after "darker", ...). */
  looks: Record<string, number>;
  keywords: Keyword[];
  site: boolean;
  /** "only buttons": results must be one of these uses. */
  only: string[];
  /** "more like the 2nd one": the slug to stay close to. */
  similar: string | null;
  /** "darker": stay above this score for that look. */
  beyond: { look: string; score: number } | null;
  vec: Float32Array | null;
};
/** The conversation so far. Lives in memory only, and is gone when the page closes. */
export type State = { intent: Intent | null; shown: string[]; seen: string[] };
export type AskOptions = { vec?: Float32Array | null; theme?: Theme };
