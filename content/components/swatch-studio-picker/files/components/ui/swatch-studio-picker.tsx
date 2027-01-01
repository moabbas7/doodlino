"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Check, Copy, Pipette } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SwatchStudioPickerProps {
  /** Hex colour, e.g. "#6366f1". */
  value: string;
  onChange: (hex: string) => void;
  /** Saved colours shown as swatches. */
  swatches?: string[];
  label?: string;
  className?: string;
}

type HSV = { h: number; s: number; v: number };

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
function hexToHsv(hex: string): HSV {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = m ? parseInt(m[1] ?? "000000", 16) : 0;
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = d === 0 ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: ((h * 60) + 360) % 360, s: max ? d / max : 0, v: max };
}
function hsvToHex({ h, s, v }: HSV) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, "0");
  };
  return `#${f(5)}${f(3)}${f(1)}`;
}
function contrastOnWhite(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c: number) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return { white: 1.05 / (L + 0.05), black: (L + 0.05) / 0.05 };
}

const DEFAULT_SWATCHES = ["#0f172a", "#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#a855f7"];

/** A colour picker with a saturation/brightness field, hue rail, hex field, swatches, eyedropper and a live contrast check. */
export default function SwatchStudioPicker({ value, onChange, swatches = DEFAULT_SWATCHES, label = "Colour", className }: SwatchStudioPickerProps) {
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(value));
  const [text, setText] = useState(value);
  const [copied, setCopied] = useState(false);
  const [canDrop, setCanDrop] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const hue = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const hex = hsvToHex(hsv);

  useEffect(() => setCanDrop("EyeDropper" in window), []);

  useEffect(() => {
    if (value.toLowerCase() !== hsvToHex(hsv).toLowerCase()) setHsv(hexToHsv(value));
    setText(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const commit = (next: HSV) => {
    setHsv(next);
    const h = hsvToHex(next);
    setText(h);
    onChange(h);
  };

  const drag = (el: HTMLDivElement | null, e: PointerEvent, apply: (x: number, y: number) => void) => {
    if (!el) return;
    el.setPointerCapture(e.pointerId);
    const at = (ev: { clientX: number; clientY: number }) => {
      const r = el.getBoundingClientRect();
      apply(clamp((ev.clientX - r.left) / r.width), clamp((ev.clientY - r.top) / r.height));
    };
    at(e);
    const move = (ev: globalThis.PointerEvent) => at(ev);
    const up = () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  };

  const keyField = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const map: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const d = map[e.key];
    if (!d) return;
    e.preventDefault();
    commit({ ...hsv, s: clamp(hsv.s + d[0]), v: clamp(hsv.v + d[1]) });
  };
  const keyHue = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 15 : 2;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); commit({ ...hsv, h: (hsv.h - step + 360) % 360 }); }
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); commit({ ...hsv, h: (hsv.h + step) % 360 }); }
  };

  const eyedrop = async () => {
    const ED = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
    if (!ED) return;
    try {
      const r = await new ED().open();
      commit(hexToHsv(r.sRGBHex));
    } catch {
      // Cancelled.
    }
  };
  const c = contrastOnWhite(hex);
  const pureHue = hsvToHex({ h: hsv.h, s: 1, v: 1 });

  return (
    <div role="group" aria-label={label} className={cn("grid w-72 grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-3 text-card-foreground shadow-lg", className)}>
      <div
        ref={field}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
        onPointerDown={(e) => drag(field.current, e, (x, y) => commit({ ...hsv, s: x, v: 1 - y }))}
        onKeyDown={keyField}
        className="relative h-40 cursor-crosshair touch-none rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${pureHue})` }}
      >
        <span className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.35)]" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hex }} />
      </div>
      <div
        ref={hue}
        role="slider"
        tabIndex={0}
        aria-label="Hue"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsv.h)}
        onPointerDown={(e) => drag(hue.current, e, (x) => commit({ ...hsv, h: x * 359.9 }))}
        onKeyDown={keyHue}
        className="relative h-3 cursor-pointer touch-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        style={{ background: "linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" }}
      >
        <span className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.35)]" style={{ left: `${(hsv.h / 360) * 100}%`, background: pureHue }} />
      </div>
      <div className="flex items-center gap-2">
        <span className="size-9 flex-none rounded-lg border border-border" style={{ background: hex }} aria-hidden="true" />
        <label htmlFor={inputId} className="sr-only">Hex value</label>
        <input
          id={inputId}
          value={text}
          spellCheck={false}
          onChange={(e) => {
            setText(e.target.value);
            const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
            if (/^#[0-9a-f]{6}$/i.test(v)) commit(hexToHsv(v));
          }}
          onBlur={() => setText(hex)}
          className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-2.5 font-mono text-sm uppercase outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button type="button" onClick={() => { void navigator.clipboard?.writeText(hex); setCopied(true); setTimeout(() => setCopied(false), 1200); }} aria-label="Copy hex" className="grid size-9 place-items-center rounded-lg border border-border hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        </button>
        {canDrop && (
          <button type="button" onClick={eyedrop} aria-label="Pick a colour from the screen" className="grid size-9 place-items-center rounded-lg border border-border hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Pipette className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div role="radiogroup" aria-label="Saved colours" className="grid grid-cols-8 gap-1.5">
        {swatches.map((s) => {
          const on = s.toLowerCase() === hex.toLowerCase();
          return (
            <button key={s} type="button" role="radio" aria-checked={on} aria-label={s} onClick={() => commit(hexToHsv(s))} className={cn("aspect-square rounded-md border border-black/10 outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card", on && "ring-2 ring-foreground ring-offset-2 ring-offset-card")} style={{ background: s }} />
          );
        })}
      </div>
      <p className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
        <span>On white {c.white.toFixed(1)}:1 {c.white >= 4.5 ? "· AA" : ""}</span>
        <span>On black {c.black.toFixed(1)}:1 {c.black >= 4.5 ? "· AA" : ""}</span>
      </p>
    </div>
  );
}
