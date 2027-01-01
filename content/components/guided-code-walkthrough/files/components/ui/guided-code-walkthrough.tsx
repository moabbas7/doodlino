"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CodeStep {
  title: string;
  body: string;
  /** First and last line this step is about, counted from 1. */
  lines: [from: number, to: number];
}

export interface GuidedCodeWalkthroughProps {
  code: string;
  steps: CodeStep[];
  /** File name above the code. */
  file?: string;
  /** Moves on by itself every so many milliseconds. 0 turns it off. */
  autoPlay?: number;
  className?: string;
}

const LINE = 26;
const TOKENS =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|async|await|import|from|export|default|if|else|for|of|in|new|throw|try|catch|type|interface|extends|class|true|false|null|undefined)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()/g;
const PAINT = ["text-[#7b88a8] italic", "text-[#f2c27b]", "text-[#8fb4ff]", "text-[#ff9e80]", "text-[#d7b8ff]"];

/** Small colouring for JavaScript and TypeScript: comments, strings, keywords, numbers, calls. */
function paint(line: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKENS)) {
    if (m.index > last) out.push(line.slice(last, m.index));
    out.push(
      <span key={m.index} className={PAINT[m.slice(1).findIndex((g) => g !== undefined)]}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  out.push(line.slice(last));
  return out;
}

/**
 * Explains a piece of code step by step. The lines a step talks about light up and scroll into
 * place while the rest steps back. It plays by itself until somebody picks a step.
 */
export default function GuidedCodeWalkthrough({ code, steps, file, autoPlay = 4500, className }: GuidedCodeWalkthroughProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const seen = useInView(root, { amount: 0.4 });
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(autoPlay > 0);
  const lines = code.replace(/\n$/, "").split("\n");
  const [from, to] = steps[step].lines;
  const running = auto && !reduce && seen && autoPlay > 0;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % steps.length), autoPlay);
    return () => clearTimeout(t);
  }, [running, step, steps.length, autoPlay]);

  useEffect(() => {
    const box = pane.current;
    if (!box) return;
    const middle = ((from - 1 + to) / 2) * LINE;
    box.scrollTo({ top: middle - box.clientHeight / 2 + 16, behavior: reduce ? "auto" : "smooth" });
  }, [from, to, reduce]);

  const choose = (i: number) => {
    setAuto(false);
    setStep(i);
  };
  const onKey = (e: KeyboardEvent) => {
    const go = { ArrowDown: step + 1, ArrowUp: step - 1, Home: 0, End: steps.length - 1 }[e.key];
    if (go === undefined || !steps[go]) return;
    e.preventDefault();
    choose(go);
    tabs.current[go]?.focus();
  };

  return (
    <section ref={root} className={cn("grid w-full overflow-hidden rounded-3xl border bg-background md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]", className)}>
      <div className="flex flex-col p-3 sm:p-4">
        <div role="tablist" aria-orientation="vertical" aria-label="Steps" onKeyDown={onKey} className="grid gap-1">
          {steps.map((s, i) => {
            const on = i === step;
            return (
              <button
                key={s.title}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${id}-t${i}`}
                aria-selected={on}
                aria-controls={`${id}-code`}
                tabIndex={on ? 0 : -1}
                onClick={() => choose(i)}
                className={cn("relative overflow-hidden rounded-2xl px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", on ? "bg-muted" : "hover:bg-muted/50")}
              >
                <span className={cn("flex items-baseline gap-3 text-sm font-semibold", !on && "text-muted-foreground")}>
                  <span className="tabular-nums opacity-50">{i + 1}</span>
                  {s.title}
                </span>
                <span className={cn("grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                  <span className="overflow-hidden">
                    <span className="block pl-6 pt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</span>
                  </span>
                </span>
                {on && running && <motion.span key={step} aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-foreground" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: autoPlay / 1000, ease: "linear" }} />}
              </button>
            );
          })}
        </div>
        {autoPlay > 0 && !reduce && (
          <button type="button" onClick={() => setAuto(!auto)} className="mt-auto inline-flex h-10 items-center gap-2 self-start rounded-full px-4 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {auto ? <Pause className="size-3.5 fill-current" aria-hidden="true" /> : <Play className="size-3.5 fill-current" aria-hidden="true" />}
            {auto ? "Pause" : "Play the steps"}
          </button>
        )}
      </div>

      <div id={`${id}-code`} role="tabpanel" aria-labelledby={`${id}-t${step}`} className="flex min-w-0 flex-col bg-[#141b2e] text-[#dbe3f5]">
        {file && <p className="border-b border-white/10 px-5 py-3 font-mono text-xs text-[#9aa7c7]">{file}</p>}
        <div ref={pane} tabIndex={0} aria-label="Code" className="relative h-[24rem] overflow-auto py-4 [scrollbar-color:#3a4566_transparent] [scrollbar-width:thin] focus-visible:outline-none">
          <div className="relative w-max min-w-full">
            <motion.span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 border-l-[3px] border-[#8fb4ff] bg-[#8fb4ff]/12"
              initial={false}
              animate={{ y: (from - 1) * LINE, height: (to - from + 1) * LINE }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 32 }}
            />
            <pre className="relative font-mono text-[13px]">
              <code>
                {lines.map((l, i) => (
                  <span key={i} style={{ height: LINE, lineHeight: `${LINE}px` }} className={cn("flex pr-6 transition-opacity duration-300", i + 1 >= from && i + 1 <= to ? "opacity-100" : "opacity-45")}>
                    <span aria-hidden="true" className="w-12 shrink-0 select-none pr-4 text-right tabular-nums text-[#66739a]">
                      {i + 1}
                    </span>
                    <span>{paint(l)}</span>
                  </span>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
