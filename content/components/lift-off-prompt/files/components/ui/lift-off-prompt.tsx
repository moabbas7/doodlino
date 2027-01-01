"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LiftOffPromptProps {
  /** Stands above the field until the first question is sent. */
  title?: string;
  /** Questions that slide through the empty field. Tab takes the one on show. */
  hints: string[];
  /** Return the answer. */
  onSend: (text: string) => Promise<string>;
  /** Name of the field for screen readers. */
  label?: string;
  className?: string;
}
interface Message {
  id: number;
  who: "me" | "it";
  text: string;
  /** Where every word stood in the field when it was sent. */
  from?: { x: number; y: number }[];
}

const TEXT = "whitespace-pre-wrap break-words text-[17px] leading-7";

/** A sent message: its words fly in from the places they had in the field. */
function Mine({ message }: { message: Message }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { from } = message;
  useLayoutEffect(() => {
    if (!from || !ref.current) return;
    const words = [...ref.current.querySelectorAll<HTMLElement>("[data-word]")];
    const runs = words.map((w, i) => {
      const r = w.getBoundingClientRect(), f = from[i];
      if (!f) return null;
      const delay = Math.min(i * 0.028, 0.5);
      return [animate(w, { x: [f.x - r.left, 0], y: [f.y - r.top, 0] }, { type: "spring", stiffness: 210, damping: 24, delay }), animate(w, { rotate: [0, i % 2 ? 7 : -7, 0] }, { duration: 0.5, delay })];
    });
    return () => runs.flat().forEach((r) => r?.complete());
  }, [from]);
  return (
    <p ref={ref} className={cn(TEXT, "relative w-fit max-w-[85%] self-end px-5 py-3")}>
      <motion.span initial={{ opacity: from ? 0 : 1, scale: from ? 0.94 : 1 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: from ? 0.22 : 0, duration: 0.3 }} className="absolute inset-0 rounded-[24px] rounded-br-lg bg-muted" />
      {message.text.split(/(\s+)/).map((w, i) => (/^\s*$/.test(w) ? w : <span key={i} data-word="" className="relative inline-block">{w}</span>))}
    </p>
  );
}

/**
 * A prompt box whose words really leave: on Enter they lift out of the field one after the other and
 * land in the conversation. While it is empty, questions slide past, and Tab takes the one on show.
 */
export default function LiftOffPrompt({ title, hints, onSend, label = "Your question", className }: LiftOffPromptProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const mirror = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [hint, setHint] = useState(0);
  const [talk, setTalk] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (text || hints.length < 2) return;
    const timer = setInterval(() => setHint((h) => (h + 1) % hints.length), 3200);
    return () => clearInterval(timer);
  }, [text, hints.length]);
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [talk, busy]);

  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    const said = text.trim();
    if (!said || busy) return;
    const from = reduce ? undefined : [...(mirror.current?.querySelectorAll("[data-word]") ?? [])].map((w) => w.getBoundingClientRect()).map((r) => ({ x: r.left, y: r.top }));
    setTalk((t) => [...t, { id: t.length, who: "me", text: said, from }]);
    setText("");
    setBusy(true);
    let answer: string;
    try {
      answer = await onSend(said);
    } catch {
      answer = "That did not work. Please send it once more.";
    }
    setTalk((t) => [...t, { id: t.length, who: "it", text: answer }]);
    setBusy(false);
  };
  const key = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send();
    } else if (e.key === "Tab" && !e.shiftKey && !text) {
      e.preventDefault();
      setText(hints[hint]);
    }
  };

  return (
    <div className={cn("flex w-full max-w-2xl flex-col", className)}>
      <div ref={log} role="log" aria-label="Conversation" className="flex min-h-0 flex-1 flex-col justify-end gap-4 px-1 pb-6">
        {talk.map((m) =>
          m.who === "me" ? (
            <Mine key={m.id} message={m} />
          ) : (
            <motion.p key={m.id} initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} className={cn(TEXT, "max-w-[90%] px-1")}>
              {m.text}
            </motion.p>
          ),
        )}
        {title && !talk.length && <h2 className="pb-2 text-center text-3xl font-semibold tracking-tight sm:text-5xl">{title}</h2>}
        {busy && (
          <p aria-label="Thinking" className="flex h-7 items-center gap-1.5 px-1">
            {[0, 1, 2].map((d) => (
              <motion.span key={d} animate={reduce ? undefined : { opacity: [0.25, 1, 0.25] }} transition={{ duration: 1.1, repeat: Infinity, delay: d * 0.16 }} className="size-2 rounded-full bg-foreground" />
            ))}
          </p>
        )}
      </div>
      <form onSubmit={send} className="relative rounded-[28px] border bg-background p-2 shadow-lg shadow-black/5 transition-shadow focus-within:border-foreground/40 focus-within:shadow-xl focus-within:shadow-black/10">
        <div className="relative grid max-h-52 overflow-y-auto px-4 pb-14 pt-3">
          {/* Same text, same place: sizes the field, and knows where every word is. */}
          <div ref={mirror} aria-hidden="true" className={cn(TEXT, "pointer-events-none invisible col-start-1 row-start-1 min-h-7")}>
            {text.split(/(\s+)/).map((w, i) => (/^\s*$/.test(w) ? w : <span key={i} data-word="">{w}</span>))}
            {"​"}
          </div>
          <textarea ref={field} id={`${id}-field`} aria-label={label} rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={key} className={cn(TEXT, "col-start-1 row-start-1 h-full resize-none overflow-hidden bg-transparent outline-none")} />
          {!text && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 top-3 h-7 overflow-hidden text-muted-foreground">
              <AnimatePresence initial={false}>
                <motion.p key={hint} initial={{ y: reduce ? 0 : 28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: reduce ? 0 : -28, opacity: 0 }} transition={{ duration: 0.42, ease: [0.3, 0, 0.2, 1] }} className="absolute inset-x-0 truncate text-[17px] leading-7">
                  {hints[hint]}
                </motion.p>
              </AnimatePresence>
            </div>
          )}
        </div>
        <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-b-[20px] bg-background pl-4">
          <p className="text-sm text-muted-foreground">
            {text ? "Enter sends it" : (
              <button type="button" onClick={() => (setText(hints[hint]), field.current?.focus())} className="rounded-md outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                Take this question
              </button>
            )}
          </p>
          <button type="submit" aria-label="Send" disabled={!text.trim() || busy} className="grid size-11 place-items-center rounded-full bg-foreground text-background outline-none transition-[opacity,scale] active:scale-90 focus-visible:ring-4 focus-visible:ring-ring/40 disabled:opacity-25">
            <ArrowUp className="size-5" strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </form>
      {/* Holds the field in the middle, and lets it sink once there is something to read. */}
      <motion.div aria-hidden="true" initial={false} animate={{ flexGrow: talk.length ? 0 : 1 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 160, damping: 26 }} className="basis-0" />
    </div>
  );
}
