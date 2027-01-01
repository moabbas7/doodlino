"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Doodlino, DoodlinoFace } from "@/components/doodlino/Doodlino";
import { useReducedMotion } from "@/lib/theme";
import { FINDER_OPEN } from "./open";
import { useFinder } from "./useFinder";
import { AnswerView, AskBox, FINDER_CSS, GREETING, Picks, Thinking, YouSaid, examples, lastAnswerId } from "./Chat";

/**
 * The round Doodlino button at the bottom right of every page except Home, and the chat panel it opens.
 * The panel is a non-modal dialog: the page behind stays usable, Escape closes it and focus goes back to the button.
 * It sits at z-60, under the "Copied" message (z-90), so that message always shows on top.
 */
export function FinderLauncher() {
  const pathname = usePathname();
  const onHome = pathname === "/" || pathname === "";
  const { messages, pose, busy, send, warm } = useFinder();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const returnFocus = useRef(false);

  const show = useCallback(() => { setOpen(true); warm().catch(() => {}); }, [warm]);
  const close = useCallback(() => { returnFocus.current = true; setOpen(false); }, []);

  // openFinder("some text") from anywhere on the site. On Home the inline chat box answers instead.
  useEffect(() => {
    if (onHome) return;
    const onOpen = (e: Event) => { const text = (e as CustomEvent<string>).detail; show(); if (text) send(text); };
    window.addEventListener(FINDER_OPEN, onOpen);
    return () => window.removeEventListener(FINDER_OPEN, onOpen);
  }, [onHome, show, send]);

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
    else if (returnFocus.current) { returnFocus.current = false; button.current?.focus(); }
  }, [open]);

  // Keep the newest question at the top of the panel, so its answer reads from the start.
  useEffect(() => {
    const box = thread.current;
    if (!box || !open) return;
    const asked = [...box.querySelectorAll<HTMLElement>("[data-you]")].pop();
    if (asked) box.scrollTo({ top: asked.offsetTop - 12, behavior: reduced ? "auto" : "smooth" });
  }, [messages.length, open, reduced]);

  if (onHome) return null;
  const latest = lastAnswerId(messages);
  // On a phone the panel covers the page, so opening a component closes it. On a desktop it stays beside the page.
  const onOpenCard = () => { if (window.matchMedia("(max-width: 639px)").matches) setOpen(false); };

  return (
    <>
      <style>{FINDER_CSS}</style>
      <button
        ref={button} type="button" onClick={show}
        aria-label="Ask Doodlino to find a component" aria-haspopup="dialog" aria-expanded={open} aria-controls="finder-panel"
        className={`on-main border-2 border-[#0d0d0d] fixed bottom-4 right-4 z-[60] grid size-14 place-items-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100 sm:bottom-5 sm:right-5 ${open ? "hidden" : ""}`}
      >
        <DoodlinoFace size={38} />
      </button>

      {open && (
        <div
          id="finder-panel" role="dialog" aria-modal="false" aria-label="Doodlino, the component finder"
          onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } }}
          className="fixed inset-2 z-[60] flex flex-col overflow-hidden rounded-[24px] border border-line bg-bg shadow-[0_16px_48px_rgb(0_0_0/0.22)] [animation:finder-pop_200ms_ease-out] motion-reduce:[animation:none] sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(44rem,calc(100dvh-2.5rem))] sm:w-[26rem]"
        >
          <header className="flex shrink-0 items-center gap-2 border-b border-line py-2 pl-3 pr-2">
            <Doodlino pose={pose} size={52} track />
            <h2 className="min-w-0 flex-1 truncate text-[1rem] font-semibold tracking-[-0.015em]">Doodlino</h2>
            <button type="button" onClick={close} aria-label="Close chat" className="btn btn-plain size-10 shrink-0 p-0"><X className="size-5" aria-hidden /></button>
          </header>

          <div ref={thread} role="log" aria-live="polite" aria-relevant="additions text" aria-label="Chat with Doodlino" tabIndex={0} className="relative min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-4">
            <p className="type-head text-[1.25rem]">{GREETING}</p>
            {messages.length === 0 && <Picks label="Examples to try" options={examples()} onPick={send} />}
            {messages.map((m) => m.from === "you"
              ? <div key={m.id} data-you className="[animation:finder-in_200ms_ease-out] motion-reduce:[animation:none]"><YouSaid text={m.text} /></div>
              : <div key={m.id} className="[animation:finder-in_200ms_ease-out] motion-reduce:[animation:none]"><AnswerView answer={m.answer} text={m.text} onPick={send} onOpen={onOpenCard} latest={m.id === latest && !busy} columns="grid-cols-1" /></div>)}
            {busy && <Thinking />}
            {/* Room below the last answer, so a new question can sit at the top of the panel. */}
            {messages.length > 0 && <div aria-hidden className="h-24" />}
          </div>

          <div className="shrink-0 border-t border-line p-3">
            <AskBox onSend={send} onWarm={() => { warm().catch(() => {}); }} inputRef={input} />
          </div>
        </div>
      )}
    </>
  );
}
