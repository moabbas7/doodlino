"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqEntry {
  question: string;
  answer: string;
  topic: string;
}
export interface HighlightSearchFaqProps {
  title: string;
  items: FaqEntry[];
  /** Where people go when nothing fits. */
  contact: { label: string; href: string };
  className?: string;
}

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Marks every searched word in a text. Accents do not matter: "cafe" also finds "café". */
function Marked({ text, words }: { text: string; words: string[] }) {
  const flat = plain(text);
  // Only when both have the same length do places in one match places in the other.
  if (!words.length || flat.length !== text.length) return text;
  const hits = words
    .flatMap((w) => {
      const at: [number, number][] = [];
      for (let i = flat.indexOf(w); i >= 0; i = flat.indexOf(w, i + w.length)) at.push([i, i + w.length]);
      return at;
    })
    .sort((a, b) => a[0] - b[0]);
  const out = [];
  let end = 0;
  for (const [a, b] of hits) {
    if (a < end) continue;
    out.push(text.slice(end, a), <mark key={a} className="rounded-[3px] bg-[#ffe27a] px-0.5 text-black">{text.slice(a, b)}</mark>);
    end = b;
  }
  return [...out, text.slice(end)];
}

/**
 * Questions and answers with a search that reads the answers too. The words you type light up
 * where they were found, and the best answer opens by itself.
 */
export default function HighlightSearchFaq({ title, items, contact, className }: HighlightSearchFaqProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const field = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [topic, setTopic] = useState("");
  /** What the reader opened or shut by hand; until then the best match is open. */
  const [chosen, setChosen] = useState<Record<string, boolean>>({});
  const topics = [...new Set(items.map((i) => i.topic))];
  const words = plain(text).split(/\s+/).filter((w) => w.length > 1);

  const found = items
    .map((it) => {
      const q = plain(it.question), a = plain(it.answer);
      const score = words.every((w) => q.includes(w) || a.includes(w)) ? words.reduce((n, w) => n + (q.includes(w) ? 3 : 0) + (a.includes(w) ? 1 : 0), 1) : 0;
      return { it, score };
    })
    .filter((r) => r.score && (!topic || r.it.topic === topic))
    .sort((a, b) => b.score - a.score);
  const isOpen = (q: string, i: number) => chosen[q] ?? (words.length > 0 && i === 0);
  const type = (v: string) => {
    setText(v);
    setChosen({});
  };

  return (
    <section aria-labelledby={`${id}-title`} className={cn("mx-auto w-full max-w-3xl", className)}>
      <h2 id={`${id}-title`} className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      <div role="search" className="relative mt-7">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          ref={field}
          type="text"
          enterKeyHint="search"
          value={text}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && type("")}
          aria-label="Search the questions"
          aria-controls={`${id}-list`}
          placeholder="Search the questions and answers"
          className="h-14 w-full rounded-2xl border bg-background pl-12 pr-12 text-base outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
        />
        {text && (
          <button type="button" aria-label="Clear the search" onClick={() => { type(""); field.current?.focus(); }} className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {["", ...topics].map((t) => (
          <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={cn("h-9 rounded-full border bg-background px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", topic === t ? "border-foreground bg-foreground text-background" : "hover:bg-accent")}>
            {t || "Everything"}
          </button>
        ))}
        <span role="status" className="ml-auto text-sm tabular-nums text-muted-foreground">
          {words.length > 0 && `${found.length} ${found.length === 1 ? "answer" : "answers"}`}
        </span>
      </div>
      <ul id={`${id}-list`} className="mt-6 border-t">
        <AnimatePresence initial={false} mode="popLayout">
          {found.map(({ it }, i) => {
            const on = isOpen(it.question, i), key = `${id}-${items.indexOf(it)}`;
            return (
              <motion.li key={it.question} layout={reduce ? false : "position"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.22 }} className="border-b">
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={key} onClick={() => setChosen({ ...chosen, [it.question]: !on })} className="flex w-full items-center justify-between gap-6 rounded-lg py-5 text-left text-lg font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span>
                      <Marked text={it.question} words={words} />
                    </span>
                    <Plus className={cn("size-5 shrink-0 text-muted-foreground transition-transform duration-200", on && "rotate-45")} aria-hidden="true" />
                  </button>
                </h3>
                <div id={key} inert={!on} className={cn("grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                  <div className="overflow-hidden">
                    <p className="max-w-prose text-pretty pb-6 leading-relaxed text-muted-foreground">
                      <Marked text={it.answer} words={words} />
                    </p>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {!found.length && (
        <p className="py-10 text-center text-muted-foreground">
          Nothing here about “{text}”.{" "}
          <a href={contact.href} className="font-medium text-foreground underline underline-offset-4">
            {contact.label}
          </a>
        </p>
      )}
    </section>
  );
}
