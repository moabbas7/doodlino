"use client";

import { Check, Copy, Pipette } from "lucide-react";
import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

export interface SpectrumColorPickerProps {
  /** Controlled colour as hex: #rrggbb, or #rrggbbaa when alpha is below 1. */
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  /** Quick-pick swatches shown under the sliders. */
  swatches?: string[];
  showAlpha?: boolean;
  label?: string;
  className?: string;
}

type Hsva = { h: number; s: number; v: number; a: number };

const DEFAULT_SWATCHES = ["#0f172a", "#ef4444", "#f97316", "#f5b70a", "#22c55e", "#14b8a6", "#3b82f6", "#6366f1", "#a855f7", "#ec4899"];

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

function hsvToRgb({ h, s, v }: Hsva) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5), f(3), f(1)].map((x) => Math.round(x * 255));
}

function rgbToHsv(r: number, g: number, b: number) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

function parseHex(hex: string): Hsva | null {
  let m = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3,4}$/i.test(m)) m = m.split("").map((c) => c + c).join("");
  if (!/^([0-9a-f]{6}|[0-9a-f]{8})$/i.test(m)) return null;
  const n = (i: number) => parseInt(m.slice(i, i + 2), 16);
  return { ...rgbToHsv(n(0), n(2), n(4)), a: m.length === 8 ? n(6) / 255 : 1 };
}

const hex2 = (n: number) => n.toString(16).padStart(2, "0");

function toHex(c: Hsva, withAlpha = true) {
  const [r, g, b] = hsvToRgb(c);
  const base = `#${hex2(r)}${hex2(g)}${hex2(b)}`;
  return withAlpha && c.a < 1 ? base + hex2(Math.round(c.a * 255)) : base;
}

const noopSubscribe = () => () => {};

const CHECKER =
  "repeating-conic-gradient(color-mix(in oklab, currentColor 18%, transparent) 0% 25%, transparent 0% 50%) 50% / 10px 10px";

/** A saturation pad, hue and alpha sliders, a hex field and swatches. Drag with a pointer or use the arrow keys. */
export default function SpectrumColorPicker({
  value,
  defaultValue = "#6366f1",
  onChange,
  swatches = DEFAULT_SWATCHES,
  showAlpha = true,
  label = "Colour",
  className,
}: SpectrumColorPickerProps) {
  const [color, setColor] = useState<Hsva>(() => parseHex(value ?? defaultValue) ?? { h: 240, s: 0.6, v: 0.9, a: 1 });
  const [synced, setSynced] = useState(value);
  const [draft, setDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const padRef = useRef<HTMLDivElement>(null);
  const id = useId();

  // follow outside changes of the controlled value
  if (value !== undefined && value !== synced) {
    setSynced(value);
    const parsed = parseHex(value);
    if (parsed && toHex(parsed) !== toHex(color)) setColor((c) => (parsed.s === 0 || parsed.v === 0 ? { ...parsed, h: c.h } : parsed));
  }

  const hex = toHex(color);
  const opaque = toHex(color, false);
  const [r, g, b] = hsvToRgb(color);

  const commit = (next: Hsva) => {
    setColor(next);
    setDraft(null);
    onChange?.(toHex(next));
  };

  const fromPad = (e: PointerEvent<HTMLDivElement>) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    commit({ ...color, s: clamp((e.clientX - rect.left) / rect.width), v: 1 - clamp((e.clientY - rect.top) / rect.height) });
  };

  const padKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const moves: Record<string, Partial<Hsva>> = {
      ArrowLeft: { s: clamp(color.s - step) },
      ArrowRight: { s: clamp(color.s + step) },
      ArrowUp: { v: clamp(color.v + step) },
      ArrowDown: { v: clamp(color.v - step) },
    };
    const m = moves[e.key];
    if (m) {
      e.preventDefault();
      commit({ ...color, ...m });
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // clipboard unavailable
    }
  };

  const canEyeDrop = useSyncExternalStore(noopSubscribe, () => "EyeDropper" in window, () => false);
  const eyeDrop = async () => {
    const Ctor = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
    if (!Ctor) return;
    try {
      const res = await new Ctor().open();
      const parsed = parseHex(res.sRGBHex);
      if (parsed) commit({ ...parsed, a: color.a });
    } catch {
      // user cancelled
    }
  };

  const sliderCls =
    "relative h-3 w-full cursor-pointer appearance-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.25),0_2px_4px_rgba(0,0,0,0.3)] [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent";

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("w-full max-w-[300px] rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-lg", className)}
    >
      {/* saturation / value pad */}
      <div
        ref={padRef}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuetext={`Saturation ${Math.round(color.s * 100)}%, brightness ${Math.round(color.v * 100)}%`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(color.s * 100)}
        onKeyDown={padKey}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPad(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPad(e);
        }}
        className="relative aspect-[4/3] w-full cursor-crosshair touch-none rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${color.h} 100% 50%))`,
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.3),0_2px_6px_rgba(0,0,0,0.35)]"
          style={{ left: `${color.s * 100}%`, top: `${(1 - color.v) * 100}%`, background: opaque }}
        />
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="relative size-10 shrink-0 overflow-hidden rounded-lg border border-border text-foreground" style={{ background: CHECKER }}>
          <span className="absolute inset-0" style={{ background: hex }} />
        </div>
        <div className="flex flex-1 flex-col gap-3">
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={Math.round(color.h)}
            onChange={(e) => commit({ ...color, h: Number(e.target.value) })}
            aria-label="Hue"
            className={sliderCls}
            style={{ background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }}
          />
          {showAlpha && (
            <div className="relative text-foreground">
              <span aria-hidden className="absolute inset-0 rounded-full" style={{ background: CHECKER }} />
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(color.a * 100)}
                onChange={(e) => commit({ ...color, a: Number(e.target.value) / 100 })}
                aria-label="Opacity"
                aria-valuetext={`${Math.round(color.a * 100)}%`}
                className={cn(sliderCls, "block")}
                style={{ background: `linear-gradient(to right, transparent, ${opaque})` }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <label htmlFor={`${id}-hex`} className="sr-only">
          Hex value
        </label>
        <div className="flex h-9 flex-1 items-center rounded-lg border border-input bg-background px-2.5 focus-within:ring-2 focus-within:ring-ring">
          <span className="text-xs text-muted-foreground">HEX</span>
          <input
            id={`${id}-hex`}
            value={draft ?? hex.toUpperCase()}
            onChange={(e) => {
              setDraft(e.target.value);
              const parsed = parseHex(e.target.value);
              if (parsed) {
                setColor(parsed);
                onChange?.(toHex(parsed));
              }
            }}
            onBlur={() => setDraft(null)}
            spellCheck={false}
            maxLength={9}
            className="ml-2 w-full min-w-0 bg-transparent font-mono text-sm uppercase outline-none"
          />
          {showAlpha && <span className="ml-1 text-xs tabular-nums text-muted-foreground">{Math.round(color.a * 100)}%</span>}
        </div>
        {canEyeDrop && (
          <button
            type="button"
            onClick={eyeDrop}
            aria-label="Pick a colour from the screen"
            className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Pipette className="size-4" />
          </button>
        )}
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy hex value"}
          className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        </button>
      </div>

      <p className="mt-2 text-[11px] tabular-nums text-muted-foreground">
        rgb({r}, {g}, {b}) · hsv({Math.round(color.h)}, {Math.round(color.s * 100)}%, {Math.round(color.v * 100)}%)
      </p>

      {swatches.length > 0 && (
        <div className="mt-3 grid grid-cols-10 gap-1.5 border-t border-border pt-3">
          {swatches.map((s) => {
            const selected = opaque.toLowerCase() === s.toLowerCase();
            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  const parsed = parseHex(s);
                  if (parsed) commit({ ...parsed, a: color.a });
                }}
                aria-label={`Use ${s}`}
                aria-pressed={selected}
                className={cn(
                  "aspect-square w-full rounded-md border border-black/10 outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
                  selected && "ring-2 ring-foreground ring-offset-1 ring-offset-card",
                )}
                style={{ background: s }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
