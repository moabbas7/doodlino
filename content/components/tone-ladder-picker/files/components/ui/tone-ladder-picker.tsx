"use client";

import { useId, useState, type CSSProperties } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Tone {
  /** 50 to 950. */
  step: number;
  hex: string;
  /** Contrast of the better of black and white text on this tone. */
  contrast: number;
  ink: "#000000" | "#ffffff";
}
export interface ToneLadderPickerProps {
  /** Name used in the copied CSS variables. */
  name?: string;
  defaultHue?: number;
  /** 0 is grey, 1 is as strong as the screen can show. */
  defaultStrength?: number;
  onChange?: (tones: Tone[]) => void;
  className?: string;
}

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const LIGHT = [0.975, 0.945, 0.885, 0.81, 0.725, 0.64, 0.555, 0.47, 0.385, 0.31, 0.225];

/** OKLCH to linear red, green and blue, which may lie outside 0 to 1. */
function linear(l: number, c: number, h: number) {
  const a = c * Math.cos((h * Math.PI) / 180), b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S, -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S, -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S];
}
/** The strongest colour of this lightness and hue that a screen can show. */
function edge(l: number, h: number) {
  let low = 0, high = 0.4;
  for (let i = 0; i < 14; i++) {
    const mid = (low + high) / 2;
    if (linear(l, mid, h).every((v) => v >= -0.0005 && v <= 1.0005)) low = mid;
    else high = mid;
  }
  return low;
}

/** Eleven tones of one hue, evenly spaced to the eye. */
export function toneLadder(hue: number, strength: number): Tone[] {
  return STEPS.map((step, i) => {
    const l = LIGHT[i];
    // Very light and very dark tones look best a little calmer.
    const rgb = linear(l, Math.min(edge(l, hue), 0.26) * strength * (0.72 + 0.28 * Math.sin((i / 10) * Math.PI)), hue).map((v) => Math.min(1, Math.max(0, v)));
    const hex = "#" + rgb.map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16).padStart(2, "0")).join("");
    const y = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
    const white = 1.05 / (y + 0.05), black = (y + 0.05) / 0.05;
    return { step, hex, contrast: Math.max(white, black), ink: white >= 4.5 || white > black ? "#ffffff" : "#000000" } as Tone;
  });
}

/**
 * Pick a hue and get the whole ladder: eleven tones from 50 to 950, spaced evenly to the eye, each
 * with the contrast of the text on it. Press a tone to copy it, or take them all as CSS variables.
 */
export default function ToneLadderPicker({ name = "brand", defaultHue = 32, defaultStrength = 0.85, onChange, className }: ToneLadderPickerProps) {
  const id = useId();
  const [hue, setHue] = useState(defaultHue);
  const [strength, setStrength] = useState(defaultStrength);
  const [copied, setCopied] = useState("");
  const tones = toneLadder(hue, strength);

  const change = (h: number, s: number) => {
    setHue(h);
    setStrength(s);
    onChange?.(toneLadder(h, s));
  };
  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      window.setTimeout(() => setCopied((c) => (c === what ? "" : c)), 1400);
    } catch {
      setCopied("");
    }
  };
  const track = "h-3 w-full cursor-pointer appearance-none rounded-full [background:var(--track)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:[background:var(--here)] [&::-moz-range-thumb]:shadow-md [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:[background:var(--here)] [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:shadow-black/30";
  const rainbow = `linear-gradient(to right, ${Array.from({ length: 13 }, (_, i) => toneLadder(i * 30, 0.9)[5].hex).join()})`;

  return (
    <section aria-label={`Tones of ${name}`} className={cn("w-full max-w-2xl", className)}>
      <ul className="flex h-56 overflow-hidden rounded-2xl">
        {tones.map((t) => {
          const now = copied === t.hex;
          return (
            <li key={t.step} className="min-w-0 flex-1 transition-[flex-grow] duration-300 ease-out focus-within:grow-[3.4] hover:grow-[3.4] motion-reduce:transition-none">
              <button
                type="button"
                onClick={() => copy(t.hex, t.hex)}
                aria-label={`Copy ${name} ${t.step}, ${t.hex}`}
                style={{ background: t.hex, color: t.ink }}
                className="group flex size-full flex-col justify-between overflow-hidden px-0.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current sm:px-2.5"
              >
                <span className="text-[10px] font-semibold tabular-nums tracking-tight sm:text-xs sm:tracking-normal">{t.step}</span>
                <span className="whitespace-nowrap text-xs tabular-nums opacity-0 transition-opacity delay-100 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="flex items-center gap-1 font-semibold">
                    {now ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                    {now ? "Copied" : t.hex}
                  </span>
                  <span className="block">{t.contrast.toFixed(1)} to 1</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-7 grid gap-6 sm:grid-cols-2 sm:gap-10">
        <label htmlFor={`${id}-hue`} className="grid gap-3 text-sm font-medium">
          <span className="flex justify-between">
            Hue <output className="tabular-nums text-muted-foreground">{hue}°</output>
          </span>
          <input id={`${id}-hue`} type="range" min={0} max={359} value={hue} onChange={(e) => change(+e.target.value, strength)} className={track} style={{ "--track": rainbow, "--here": tones[5].hex } as CSSProperties} />
        </label>
        <label htmlFor={`${id}-str`} className="grid gap-3 text-sm font-medium">
          <span className="flex justify-between">
            Strength <output className="tabular-nums text-muted-foreground">{Math.round(strength * 100)}%</output>
          </span>
          <input id={`${id}-str`} type="range" min={0} max={100} value={Math.round(strength * 100)} onChange={(e) => change(hue, +e.target.value / 100)} className={track} style={{ "--track": `linear-gradient(to right, ${toneLadder(hue, 0)[5].hex}, ${toneLadder(hue, 1)[5].hex})`, "--here": tones[5].hex } as CSSProperties} />
        </label>
      </div>
      <button
        type="button"
        onClick={() => copy(tones.map((t) => `--${name}-${t.step}: ${t.hex};`).join("\n"), "all")}
        className="mt-7 inline-flex h-10 items-center gap-2 rounded-lg border bg-background px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {copied === "all" ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {copied === "all" ? "Copied" : "Copy as CSS variables"}
      </button>
      <span role="status" className="sr-only">
        {copied && "Copied"}
      </span>
    </section>
  );
}
