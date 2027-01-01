"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ChatFaqEntry {
  question: string;
  answer: string;
}

export interface ChatThreadFaqProps {
  entries: ChatFaqEntry[];
  /** Who answers. The picture is optional; without it the first letter is shown. */
  agent: { name: string; role?: string; avatar?: string };
  /** Entries that are open from the start, by index. */
  defaultOpen?: number[];
  /** How long the typing dots show before an answer, in milliseconds. */
  typingMs?: number;
  /** Bubble colour of the visitor's questions. */
  accent?: string;
  className?: string;
}

function Face({ agent, className }: { agent: ChatThreadFaqProps["agent"]; className?: string }) {
  return agent.avatar ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={agent.avatar} alt="" className={cn("rounded-full object-cover", className)} />
  ) : (
    <span aria-hidden="true" className={cn("grid place-items-center rounded-full bg-foreground text-xs font-semibold text-background", className)}>
      {agent.name[0]}
    </span>
  );
}

/**
 * An FAQ that reads like a conversation. Every question is a message the visitor could have sent;
 * press it and the answer is typed back underneath. Several answers can stay open at once.
 */
export default function ChatThreadFaq({ entries, agent, defaultOpen = [0], typingMs = 750, accent = "#4338ca", className }: ChatThreadFaqProps) {
  const reduce = useReducedMotion();
  const id = useId();
  const [open, setOpen] = useState<number[]>(defaultOpen);
  const [typing, setTyping] = useState<number[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const all = timers.current;
    return () => all.forEach((t) => clearTimeout(t));
  }, []);

  const toggle = (i: number) => {
    clearTimeout(timers.current.get(i));
    if (open.includes(i)) {
      setOpen((o) => o.filter((x) => x !== i));
      setTyping((t) => t.filter((x) => x !== i));
      return;
    }
    setOpen((o) => [...o, i]);
    if (reduce || typingMs <= 0) return;
    setTyping((t) => [...t, i]);
    timers.current.set(i, setTimeout(() => setTyping((t) => t.filter((x) => x !== i)), typingMs));
  };

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 34 };

  return (
    <section className={cn("mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border bg-background shadow-xl shadow-black/5", className)}>
      <header className="flex items-center gap-3 border-b px-5 py-4">
        <span className="relative">
          <Face agent={agent} className="size-10" />
          <span aria-hidden="true" className="absolute -right-0.5 bottom-0 size-3 rounded-full border-2 border-background bg-sky-500" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{agent.name}</p>
          {agent.role && <p className="truncate text-xs text-muted-foreground">{agent.role}</p>}
        </div>
      </header>

      <div className="grid gap-3 p-4 sm:p-5">
        {entries.map((entry, i) => {
          const isOpen = open.includes(i);
          const isTyping = typing.includes(i);
          return (
            <div key={entry.question} className="grid">
              <h3 className="flex justify-end">
                <button
                  type="button"
                  id={`${id}-q${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`${id}-a${i}`}
                  onClick={() => toggle(i)}
                  style={isOpen ? { background: accent, borderColor: accent } : undefined}
                  className={cn(
                    "max-w-[85%] rounded-[1.25rem] rounded-br-md border px-4 py-2.5 text-left text-sm leading-snug transition-colors duration-200",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    isOpen ? "text-white" : "bg-background hover:bg-accent",
                  )}
                >
                  {entry.question}
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="answer"
                    id={`${id}-a${i}`}
                    role="region"
                    aria-labelledby={`${id}-q${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={spring}
                    className="overflow-hidden"
                  >
                    <div className="flex items-end gap-2 pt-3">
                      <Face agent={agent} className="size-7 shrink-0" />
                      <motion.div layout={!reduce} transition={spring} style={{ borderRadius: 20 }} className="max-w-[82%] overflow-hidden bg-muted px-4 py-2.5 text-sm leading-relaxed" aria-live="polite">
                        {isTyping ? (
                          <motion.span layout="position" className="flex h-5 items-center gap-1" role="status" aria-label={`${agent.name} is typing`}>
                            {[0, 1, 2].map((d) => (
                              <motion.span
                                key={d}
                                className="size-1.5 rounded-full bg-muted-foreground"
                                animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 0.8, repeat: Infinity, delay: d * 0.14, ease: "easeInOut" }}
                              />
                            ))}
                          </motion.span>
                        ) : (
                          <motion.p layout="position" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
                            {entry.answer}
                          </motion.p>
                        )}
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
