// Doodlino's drawing, as plain data. Shared by the React component (Doodlino.tsx)
// and by scripts/build-brand.mjs, so the logo files and the live character are
// always the same drawing. No DOM, no React, no randomness at run time.

/** @typedef {"hello" | "idle" | "thinking" | "found" | "none" | "copied" | "sleeping"} Pose */

/** Square canvas of the full character. */
export const VIEW = 120;
/** Middle of the scribble (also the point it spins around). */
export const BODY = { cx: 60, cy: 56 };
/** Tight square crop used by the face-only logo: "x y w h". */
export const FACE_VIEWBOX = "22.5 20 77 77";

export const SCRIBBLE_WIDTH = 5.2;
export const LIMB_WIDTH = 4.5;
export const MOUTH_WIDTH = 3.6;

/**
 * The scribble: one long looping line, like a crayon going round and round
 * while the hand drifts. Built once from a fixed seed, so it is the same
 * tangle everywhere (server, browser and the logo script).
 * @returns {string}
 */
function buildScribble() {
  let seed = 20261;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const { cx, cy } = BODY;
  const LOOPS = 13;
  const STEPS = 10;
  /** @type {Array<[number, number]>} */
  const pts = [];
  for (let i = 0; i <= LOOPS * STEPS; i++) {
    const loop = i / STEPS;
    const t = loop * Math.PI * 2;
    // each time round is a squashed loop, and the squash turns a bit every time,
    // so loop ends poke out all around the edge
    const turn = loop * 0.93 + 0.4;
    const big = loop % 3 < 1.9;
    const a = (big ? 36 : 22) + (rnd() - 0.5) * 4;
    const b = (big ? 18 : 15) + (rnd() - 0.5) * 4;
    const ex = Math.cos(t) * a;
    const ey = Math.sin(t) * b;
    // the hand also drifts a little around the middle
    const da = loop * 1.7;
    const x = Math.cos(da) * 3 + ex * Math.cos(turn) - ey * Math.sin(turn);
    const y = Math.sin(da) * 3 + ex * Math.sin(turn) + ey * Math.cos(turn);
    pts.push([cx + x, cy + y * 0.96]);
  }
  const f = (/** @type {number} */ n) => String(Math.round(n * 10) / 10);
  // Smooth line through the midpoints (each point is a curve handle). "T" keeps it short.
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += i === 1 ? `Q${f(pts[1][0])} ${f(pts[1][1])} ${f(mx)} ${f(my)}` : `T${f(mx)} ${f(my)}`;
  }
  const last = pts[pts.length - 1];
  return `${d}T${f(last[0])} ${f(last[1])}`;
}

export const SCRIBBLE_D = buildScribble();
/** The middle of the tangle, where the line has gone over itself so often that it is solid. */
export const CORE = { cx: 60, cy: 57, r: 22 };

/** Two stick legs with little feet that point outwards. */
export const LEGS_D = "M52 82L49 110h-8M68 82L71 110h8";

export const EYES = [
  { cx: 47.5, cy: 50 },
  { cx: 72.5, cy: 50 },
];
export const EYE_R = 11.5;
export const EYE_RING = 2;
export const PUPIL_R = 4.8;
/** How far (in drawing units) a pupil may move from the middle of its eye. */
export const PUPIL_TRAVEL = 5;
/** Closed eyes: two curved lines, drawn in the eye colour over the scribble. */
export const EYES_CLOSED_D = "M38 50q9.5 8 19 0M63 50q9.5 8 19 0";

/** The sleeping "z z" (drawn in ink, beside the head). */
export const ZZ = ["M96 24h9l-9 10h9", "M107 7h7l-7 8h7"];

/**
 * @typedef {{ d: string, fill?: boolean, width?: number }} Mouth
 * @typedef {{ d: string, pivot: [number, number], hand?: { d: string, width: number } }} Arm
 * @typedef {{ mouth: Mouth, arms: Arm[], look: [number, number], closed?: boolean }} PoseShape
 */

/** @type {Record<Pose, PoseShape>} */
export const POSES = {
  // waving one arm, lopsided cheeky smile
  hello: {
    mouth: { d: "M49 68Q58 80 71 66M68.500 63q4.500 1 4 6" },
    arms: [{ d: "M89 62L108 36", pivot: [89, 62] }],
    look: [1, 1],
  },
  // standing by, one arm down (the headline uses this after the wave)
  idle: {
    mouth: { d: "M49 68Q58 80 71 66M68.500 63q4.500 1 4 6" },
    arms: [{ d: "M89 64L104 78", pivot: [89, 64] }],
    look: [-2, 0.5],
  },
  // looking up and aside, small sideways mouth (the scribble spins)
  thinking: {
    mouth: { d: "M55 72q8-4 14 1" },
    arms: [],
    look: [3.2, -4.2],
  },
  // both arms up, wide open happy mouth
  found: {
    mouth: { d: "M48 66Q60 86 72 66Z", fill: true },
    arms: [
      { d: "M32 46L13 21", pivot: [32, 46] },
      { d: "M88 46L107 21", pivot: [88, 46] },
    ],
    look: [0, -1.5],
  },
  // nothing found: scratching its head, wobbly puzzled mouth
  none: {
    mouth: { d: "M49 72q4-6 8 0t8 0t7-1" },
    arms: [{ d: "M88 66L111 52L93 27", pivot: [88, 66] }],
    look: [-3, 1.5],
  },
  // thumbs up
  copied: {
    mouth: { d: "M49 68Q58 80 71 66M68.500 63q4.500 1 4 6" },
    arms: [{ d: "M88 63L101 55M102 48L101 37", pivot: [88, 63], hand: { d: "M103 52h6", width: 11 } }],
    look: [2, 0],
  },
  // eyes closed, tiny round mouth, "z z"
  sleeping: {
    mouth: { d: "M56.500 71a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0-7 0" },
    arms: [],
    look: [0, 0],
    closed: true,
  },
};

/** @type {Pose[]} */
export const POSE_NAMES = ["hello", "idle", "thinking", "found", "none", "copied", "sleeping"];

// ---------------------------------------------------------------------------
// Still pictures as SVG text (used by the logo script and for checking poses).

/**
 * Paint attributes. With real colours it writes fill/stroke; with `css` it writes
 * class names instead (ink: "i" stroke / "I" fill, eye colour: "e" stroke / "E" fill).
 * @param {{ ink: string, eye: string, css?: boolean }} c
 * @param {"ink" | "eye" | null} fill
 * @param {"ink" | "eye" | null} stroke
 */
function paint(c, fill, stroke) {
  if (c.css) {
    const names = [fill === "ink" ? "I" : fill === "eye" ? "E" : "", stroke === "ink" ? "i" : stroke === "eye" ? "e" : ""].filter(Boolean);
    return `class="${names.join(" ")}"${fill ? "" : ' fill="none"'}`;
  }
  return `fill="${fill ? c[fill] : "none"}"${stroke ? ` stroke="${c[stroke]}"` : ""}`;
}

/**
 * @param {{ ink: string, eye: string, css?: boolean }} c
 * @param {Pose} pose
 * @param {boolean} faceOnly
 */
function inner(c, pose, faceOnly) {
  const p = POSES[pose];
  const round = 'stroke-linecap="round" stroke-linejoin="round"';
  let s = "";
  if (!faceOnly) s += `<path d="${LEGS_D}" ${paint(c, null, "ink")} stroke-width="${LIMB_WIDTH}" ${round}/>`;
  s += `<circle cx="${CORE.cx}" cy="${CORE.cy}" r="${CORE.r}" ${paint(c, "ink", null)}/>`;
  s += `<path d="${SCRIBBLE_D}" ${paint(c, null, "ink")} stroke-width="${SCRIBBLE_WIDTH}" ${round}/>`;
  if (!faceOnly) {
    for (const a of p.arms) {
      s += `<path d="${a.d}" ${paint(c, null, "ink")} stroke-width="${LIMB_WIDTH}" ${round}/>`;
      if (a.hand) s += `<path d="${a.hand.d}" ${paint(c, null, "ink")} stroke-width="${a.hand.width}" ${round}/>`;
    }
    if (pose === "sleeping") for (const z of ZZ) s += `<path d="${z}" ${paint(c, null, "ink")} stroke-width="3" ${round}/>`;
  }
  if (p.closed) {
    s += `<path d="${EYES_CLOSED_D}" ${paint(c, null, "eye")} stroke-width="${MOUTH_WIDTH}" ${round}/>`;
  } else {
    for (const e of EYES) {
      s += `<circle cx="${e.cx}" cy="${e.cy}" r="${EYE_R}" ${paint(c, "eye", "ink")} stroke-width="${EYE_RING}"/>`;
      s += `<circle cx="${e.cx + p.look[0]}" cy="${e.cy + p.look[1]}" r="${PUPIL_R}" ${paint(c, "ink", null)}/>`;
    }
  }
  s += `<path d="${p.mouth.d}" ${paint(c, p.mouth.fill ? "eye" : null, "eye")} stroke-width="${MOUTH_WIDTH}" ${round}/>`;
  return s;
}

/**
 * The full character as SVG text.
 * @param {{ pose?: Pose, ink?: string, eye?: string, size?: number, x?: number, y?: number, background?: string }} [o]
 */
export function doodlinoSvg(o = {}) {
  const { pose = "hello", ink = "#0d0d0d", eye = "#ffffff", size = VIEW, x, y, background } = o;
  const pos = x == null && y == null ? "" : ` x="${x ?? 0}" y="${y ?? 0}"`;
  const bg = background ? `<rect width="${VIEW}" height="${VIEW}" fill="${background}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg"${pos} width="${size}" height="${size}" viewBox="0 0 ${VIEW} ${VIEW}">${bg}${inner({ ink, eye }, pose, false)}</svg>`;
}

/**
 * Only the face (scribble, eyes, smile) as SVG text.
 * `css: true` paints with class names (i, I, e, E) so a <style> can set the colours;
 * pass that <style> in `head`.
 * @param {{ ink?: string, eye?: string, size?: number, x?: number, y?: number, css?: boolean, head?: string }} [o]
 */
export function faceSvg(o = {}) {
  const { ink = "#0d0d0d", eye = "#ffffff", size = 77, x, y, css = false, head = "" } = o;
  const pos = x == null && y == null ? "" : ` x="${x ?? 0}" y="${y ?? 0}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg"${pos} width="${size}" height="${size}" viewBox="${FACE_VIEWBOX}">${head}${inner({ ink, eye, css }, "hello", true)}</svg>`;
}
