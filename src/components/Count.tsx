// A count in a doodled ring: a wobbly hand-drawn circle around the number, beside its name.
// Screen readers hear ", 26 components" after the name; the visible number is hidden from them.
const RINGS = [
  "M24 3C36 2 46 8 45 17C44 26 34 30 23 29C11 28 2 23 3 14C4 6 14 2 27 4",
  "M20 4C8 5 2 11 3 18C4 26 16 30 27 29C38 28 46 22 45 14C44 6 33 2 18 5",
  "M26 2C39 3 46 10 44 18C42 27 30 30 20 29C9 27 1 21 4 12C6 5 17 2 30 3",
  "M22 29C10 29 2 23 3 15C4 7 13 2 25 3C37 4 46 9 45 17C44 25 35 30 19 28",
];

type Props = { n: number; noun?: string; draw?: boolean; className?: string; live?: boolean };

export function Count({ n, noun = "components", draw = false, className = "", live = false }: Props) {
  const one = noun.endsWith("ies") ? noun.slice(0, -3) + "y" : noun.replace(/s$/, "");
  return (
    <span className={`count ${draw ? "count-draw" : ""} ${className}`} aria-live={live ? "polite" : undefined}>
      <span className="sr-only">, {n} {n === 1 ? one : noun}</span>
      <span aria-hidden>{n}</span>
      <svg aria-hidden viewBox="0 0 48 32" preserveAspectRatio="none" focusable="false"><path d={RINGS[(n + String(n).length) % 4]} pathLength={1} /></svg>
    </span>
  );
}
