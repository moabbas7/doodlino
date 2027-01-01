"use client";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/theme";
import { FINDER_OPEN } from "./open";
import { useFinder } from "./useFinder";
import { AnswerView, AskBox, FINDER_CSS, GREETING, Picks, Thinking, YouSaid, examples } from "./Chat";

/** The chat box on Home: example chips, and the answer straight below. */
export function FinderHome() {
  const { messages, pose, busy, send, warm } = useFinder();
  const reduced = useReducedMotion();
  const input = useRef<HTMLInputElement>(null);
  const section = useRef<HTMLElement>(null);

  // Other parts of the site can hand a request over: openFinder("dark pricing").
  useEffect(() => {
    const onOpen = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      section.current?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
      input.current?.focus({ preventScroll: true });
      warm().catch(() => {});
      if (text) send(text);
    };
    window.addEventListener(FINDER_OPEN, onOpen);
    return () => window.removeEventListener(FINDER_OPEN, onOpen);
  }, [send, warm, reduced]);

  // Home shows the latest question and its answer. The whole conversation is still remembered for follow-ups.
  let lastYou = -1;
  for (let i = messages.length - 1; i >= 0; i--) if (messages[i].from === "you") { lastYou = i; break; }
  const you = lastYou >= 0 ? messages[lastYou] : null;
  const reply = lastYou >= 0 && messages[lastYou + 1]?.from === "doodlino" ? messages[lastYou + 1] : null;
  const started = messages.length > 0;

  return (
    <section ref={section} aria-label="Ask Doodlino for a component" className="scroll-mt-24">
      <style>{FINDER_CSS}</style>
      <div className="flex items-end gap-3 sm:gap-5">
        <div className="min-w-0 flex-1 rounded-[28px] bg-panel p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <h2 className="type-head text-[1.25rem] sm:text-[1.375rem]">{GREETING}</h2>
          </div>
          <div className="mt-3.5"><AskBox onSend={send} onWarm={() => { warm().catch(() => {}); }} inputRef={input} tone="page" /></div>
          <Picks label="Examples to try" options={examples()} onPick={send} className="mt-3 [&>button]:bg-bg" />
        </div>
      </div>

      <div role="log" aria-live="polite" aria-relevant="additions text" aria-label="Doodlino's answers" className={started ? "mt-6" : ""}>
        {you && (
          <div key={you.id} className="[animation:finder-in_220ms_ease-out] motion-reduce:[animation:none]">
            <YouSaid text={you.text} />
            <div className="mt-4">
              {reply
                ? <AnswerView answer={reply.answer} text={reply.text} onPick={send} latest columns="sm:grid-cols-2 lg:grid-cols-3" />
                : busy && <Thinking />}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
