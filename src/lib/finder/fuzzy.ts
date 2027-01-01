// A small typo fixer: "pricng" -> "pricing", "contct" -> "contact", "dashbord" -> "dashboard".
// Careful on purpose, so a real word the library has never heard of ("racing") is not bent into one it has ("rating").

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const NEAR = new Map<string, string>();
ROWS.forEach((row, r) => [...row].forEach((ch, i) => {
  let near = (row[i - 1] || "") + (row[i + 1] || "");
  for (const other of [ROWS[r - 1], ROWS[r + 1]]) if (other) near += (other[i - 1] || "") + (other[i] || "") + (other[i + 1] || "");
  NEAR.set(ch, near);
}));
const VOWELS = "aeiouy";

/** Edit distance where swapping two neighbouring letters counts as one slip. Gives up early past `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const m = a.length, n = b.length;
  let prev2: number[] = [], prev: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      if (v < best) best = v;
    }
    if (best > max) return max + 1;
    prev2 = prev; prev = cur;
  }
  return prev[n];
}

/** One wrong letter is believable as a typo when the keys are neighbours or both are vowels. */
function believableSwap(a: string, b: string): boolean {
  if (a.length !== b.length) return true;
  let at = -1;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { if (at >= 0) return true; at = i; }
  if (at < 0) return true;
  const x = a[at], y = b[at];
  return (VOWELS.includes(x) && VOWELS.includes(y)) || (NEAR.get(x) || "").includes(y);
}

export type Speller = (word: string) => string | null;

/** `strong` words (the dictionary) win over `weak` ones (words found in descriptions). */
export function makeSpeller(strong: Iterable<string>, weak: Iterable<string>, filler: Iterable<string> = []): Speller {
  const rank = new Map<string, number>();
  for (const w of weak) if (w.length >= 4 && !/\d/.test(w)) rank.set(w, 1);
  for (const w of strong) if (w.length >= 4 && !/\d/.test(w)) rank.set(w, 2);
  for (const w of filler) if (w.length >= 4 && !/\d/.test(w)) rank.set(w, 3); // "somthing" is "something", not "soothing"
  const byLength = new Map<number, string[]>();
  for (const w of rank.keys()) { const list = byLength.get(w.length) || []; list.push(w); byLength.set(w.length, list); }
  const memo = new Map<string, string | null>();

  return (word) => {
    if (word.length < 4 || /\d/.test(word)) return null;
    if (memo.has(word)) return memo.get(word)!;
    const max = word.length >= 8 ? 2 : 1;
    let best: string | null = null, bestScore = Infinity;
    for (let len = word.length - max; len <= word.length + max; len++) {
      for (const cand of byLength.get(len) || []) {
        const sameStart = cand[0] === word[0] || (cand[0] === word[1] && cand[1] === word[0]);
        if (!sameStart) continue;
        const d = distance(word, cand, max);
        if (d > max || d === 0) continue;
        const strongWord = (rank.get(cand) || 0) >= 2;
        if (d === 2 && !strongWord) continue;
        if (d === 1 && word.length < 7 && !believableSwap(word, cand)) continue;
        if (word.length < 6 && !strongWord) continue; // short words: only fix towards the dictionary
        const score = d * 10 - (rank.get(cand) || 0) * 3;
        if (score < bestScore || (score === bestScore && best !== null && cand < best)) { best = cand; bestScore = score; }
      }
    }
    memo.set(word, best);
    return best;
  };
}
