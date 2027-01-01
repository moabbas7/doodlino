"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Check, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type Kind = "pricing" | "dashboard" | "form";

const DEFAULT_PROMPTS: { text: string; kind: Kind }[] = [
  { text: "A pricing page for a coffee subscription", kind: "pricing" },
  { text: "A dashboard to track my weekly runs", kind: "dashboard" },
  { text: "A signup form for a neighbourhood book club", kind: "form" },
];

const Block = ({ className, delay, children }: { className?: string; delay: number; children?: React.ReactNode }) => (
  <div className={cn("animate-in rounded-xl border bg-card fade-in slide-in-from-bottom-2", className)} style={{ animationDelay: `${delay}ms`, animationDuration: "450ms", animationFillMode: "both" }}>
    {children}
  </div>
);

function Preview({ kind }: { kind: Kind }) {
  if (kind === "pricing")
    return (
      <div className="flex h-full flex-col p-4 text-left">
        <Block delay={0} className="flex items-center justify-between border-0 bg-transparent">
          <span className="text-sm font-semibold">Roastery Club</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">Billed monthly</span>
        </Block>
        <div className="mt-3 grid flex-1 grid-cols-3 gap-2.5">
          {[
            ["Taster", "$12", ["250g every month", "Single origin", "Free grinding"]],
            ["Daily", "$24", ["500g every fortnight", "Roaster's pick", "Free delivery"]],
            ["Café", "$48", ["2kg every month", "Two origins", "Priority roast"]],
          ].map(([n, price, feats], i) => (
            <Block key={n as string} delay={120 + i * 120} className={cn("flex flex-col p-3", i === 1 && "border-foreground shadow-md")}>
              <span className="flex items-center justify-between text-[11px] text-muted-foreground">
                {n}
                {i === 1 && <span className="rounded-full bg-foreground px-1.5 text-[9px] text-background">Popular</span>}
              </span>
              <span className="mt-1 text-xl font-semibold tracking-tight">
                {price}
                <span className="text-[10px] font-normal text-muted-foreground"> /mo</span>
              </span>
              <ul className="mt-2 space-y-1 text-[10px] text-muted-foreground">
                {(feats as string[]).map((f) => (
                  <li key={f} className="flex gap-1">
                    <Check className="size-3 shrink-0 text-foreground" /> {f}
                  </li>
                ))}
              </ul>
              <span className={cn("mt-auto rounded-md py-1.5 text-center text-[10px] font-medium", i === 1 ? "bg-foreground text-background" : "bg-muted")}>Subscribe</span>
            </Block>
          ))}
        </div>
      </div>
    );
  if (kind === "dashboard") {
    const pts = [3.2, 5.1, 0, 8.4, 6.2, 10.5, 9.2];
    const max = 11;
    const line = pts.map((v, i) => `${(i / 6) * 100},${40 - (v / max) * 36}`).join(" ");
    return (
      <div className="grid h-full grid-cols-3 grid-rows-[auto_1fr] gap-2.5 p-4 text-left">
        {[
          ["Distance", "42.6 km", "+12%"],
          ["Avg pace", "5:12 /km", "−0:08"],
          ["Runs", "6", "of 7 planned"],
        ].map(([l, v, d], i) => (
          <Block key={l} delay={i * 100} className="p-3">
            <span className="text-[10px] text-muted-foreground">{l}</span>
            <span className="block text-base font-semibold tracking-tight">{v}</span>
            <span className="text-[10px] text-muted-foreground">{d}</span>
          </Block>
        ))}
        <Block delay={320} className="col-span-3 flex flex-col p-3">
          <span className="text-[10px] text-muted-foreground">This week, km per day</span>
          <svg viewBox="0 0 100 42" preserveAspectRatio="none" className="mt-1 w-full flex-1 overflow-visible">
            <polygon points={`0,42 ${line} 100,42`} className="fill-foreground/10" />
            <polyline points={line} fill="none" className="stroke-foreground" strokeWidth="1.2" vectorEffect="non-scaling-stroke" strokeDasharray="300" strokeDashoffset="300" style={{ animation: "pb-draw 1.2s .45s ease-out forwards" }} />
          </svg>
          <span className="mt-1 flex justify-between text-[9px] text-muted-foreground">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </span>
        </Block>
      </div>
    );
  }
  return (
    <div className="flex h-full items-center justify-center p-4 text-left">
      <Block delay={0} className="w-full max-w-[300px] space-y-2 p-4">
        <span className="block text-sm font-semibold">Join the Page Turners</span>
        <span className="block text-[10px] text-muted-foreground">We meet every second Thursday at the corner café.</span>
        {[
          ["Name", "Amara Okafor"],
          ["Email", "amara@hey.com"],
          ["Favourite genre", "Slow-burn mysteries"],
        ].map(([f, v], i) => (
          <Block key={f} delay={120 + i * 110} className="border-0 bg-transparent">
            <span className="text-[10px] text-muted-foreground">{f}</span>
            <span className="mt-0.5 block h-7 rounded-md border bg-background px-2 text-[11px] leading-7">{v}</span>
          </Block>
        ))}
        <Block delay={480} className="h-8 border-foreground bg-foreground text-center text-xs leading-8 font-medium text-background">
          Save my seat
        </Block>
      </Block>
    </div>
  );
}

/**
 * An AI product hero: prompts type themselves into the input, then a preview
 * of the requested screen assembles block by block.
 */
export function PromptBuildHero({
  brand = "Sketchpad",
  title = "Describe it. Watch it build.",
  description = "Type what you need in plain words. Sketchpad turns it into a working, editable interface in seconds.",
  prompts = DEFAULT_PROMPTS,
  className,
}: {
  brand?: string;
  title?: string;
  description?: string;
  prompts?: { text: string; kind: Kind }[];
  className?: string;
}) {
  const [idx, setIdx] = useState(0);
  // Start on a finished screen so the first thing people see is a result.
  const [typed, setTyped] = useState(() => prompts[0]?.text.length ?? 0);
  const [phase, setPhase] = useState<"typing" | "thinking" | "done">("done");
  const current = prompts[idx];

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let id: number;
    if (phase === "typing") {
      if (typed < current.text.length) id = window.setTimeout(() => setTyped(still ? current.text.length : typed + 1), 38);
      else id = window.setTimeout(() => setPhase("thinking"), 350);
    } else if (phase === "thinking") {
      id = window.setTimeout(() => setPhase("done"), 1000);
    } else {
      id = window.setTimeout(() => {
        setIdx((i) => (i + 1) % prompts.length);
        setTyped(0);
        setPhase("typing");
      }, 3600);
    }
    return () => window.clearTimeout(id);
  }, [phase, typed, current.text.length, prompts.length]);

  return (
    <section className={cn("relative flex h-svh min-h-[700px] w-full flex-col overflow-hidden bg-background text-foreground", className)}>
      <style>{`@keyframes pb-draw { to { stroke-dashoffset: 0 } }`}</style>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_40%_at_50%_0%,color-mix(in_oklab,var(--foreground)_8%,transparent),transparent)]" />
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="flex items-center gap-2 font-semibold">
          <Sparkles className="size-4" /> {brand}
        </span>
        <nav className="hidden gap-7 text-sm text-muted-foreground md:flex">
          {["Examples", "Pricing", "Docs"].map((l) => (
            <a key={l} href="#" className="hover:text-foreground">
              {l}
            </a>
          ))}
        </nav>
        <a href="#" className="rounded-full bg-foreground px-4 py-1.5 text-sm font-medium text-background">
          Try it free
        </a>
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-6 pt-6 text-center md:pt-12">
        <h1 className="text-[clamp(2.5rem,6.5vw,5rem)] leading-[1] font-semibold tracking-[-0.04em] text-balance">{title}</h1>
        <p className="mt-4 max-w-lg text-muted-foreground">{description}</p>

        <div className="mt-8 flex w-full max-w-xl items-center gap-2 rounded-2xl border bg-card p-2 pl-4 text-left shadow-[0_10px_40px_-12px_rgba(0,0,0,.18)]">
          <p className="min-h-6 flex-1 truncate text-sm" aria-live="polite">
            {current.text.slice(0, typed)}
            {phase === "typing" && <span className="ml-px inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-foreground" />}
          </p>
          <span className={cn("flex size-9 items-center justify-center rounded-xl bg-foreground text-background transition-opacity", phase === "typing" && "opacity-40")}>
            {phase === "thinking" ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-4" />}
          </span>
        </div>

        <div className="mt-6 w-full max-w-xl overflow-hidden rounded-2xl border bg-muted/40 shadow-sm">
          <div className="flex items-center gap-1.5 border-b bg-card px-3 py-2">
            {[0, 1, 2].map((d) => (
              <span key={d} className="size-2.5 rounded-full bg-muted-foreground/30" />
            ))}
            <span className="ml-2 truncate text-[11px] text-muted-foreground">preview — {current.kind}</span>
          </div>
          <div className="relative h-[min(40vh,300px)]">
            {phase === "done" ? (
              <Preview key={idx} kind={current.kind} />
            ) : (
              <div className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
                {phase === "thinking" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Building your screen…
                  </>
                ) : (
                  "Your screen will appear here"
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default PromptBuildHero;
