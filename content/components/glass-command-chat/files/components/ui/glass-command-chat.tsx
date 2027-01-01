"use client";

import { useEffect, useId, useMemo, useRef, useState, type ComponentType, type KeyboardEvent, type SVGProps } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChatCommand {
  /** What the user types after the slash, e.g. "summarize". */
  id: string;
  label: string;
  description: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
}

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export interface GlassCommandChatProps {
  greeting?: string;
  hint?: string;
  placeholder?: string;
  commands: ChatCommand[];
  /** Answers a message; may return a promise. Without it, the chat echoes a short note. */
  onSend?: (text: string) => string | Promise<string>;
  className?: string;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * A frosted chat panel over drifting colour. Type "/" to open the command list,
 * pick with the arrow keys and Enter, or tap one of the chips under the box.
 */
export default function GlassCommandChat({
  greeting = "How can I help today?",
  hint = "Type / for commands",
  placeholder = "Ask anything…",
  commands,
  onSend,
  className,
}: GlassCommandChatProps) {
  const reduce = useReducedMotion();
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const [active, setActive] = useState(0);
  const area = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const listId = useId();

  const query = text.startsWith("/") && !text.includes(" ") ? text.slice(1).toLowerCase() : null;
  const matches = useMemo(() => (query === null ? [] : commands.filter((c) => c.id.includes(query) || c.label.toLowerCase().includes(query))), [commands, query]);
  const open = matches.length > 0;

  // Grow the box with its text, up to a limit.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [text]);

  useEffect(() => {
    // Braces matter: scrollTo can return a promise, and an effect may only return a cleanup.
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, thinking, reduce]);

  const pick = (c: ChatCommand) => {
    setText(`/${c.id} `);
    setActive(0);
    area.current?.focus();
  };

  const send = async () => {
    const t = text.trim();
    if (!t || thinking) return;
    setMessages((m) => [...m, { role: "user", text: t }]);
    setText("");
    setThinking(true);
    try {
      const reply = onSend ? await onSend(t) : `Got it: “${t}”. Connect onSend to answer for real.`;
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "Something went wrong. Try again." }]);
    } finally {
      setThinking(false);
    }
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (open) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % matches.length); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + matches.length) % matches.length); return; }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); pick(matches[Math.min(active, matches.length - 1)]); return; }
      if (e.key === "Escape") { e.preventDefault(); setText(""); return; }
    }
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); }
  };

  return (
    <div className={cn("relative isolate overflow-hidden rounded-[28px] bg-neutral-950 p-4 text-white sm:p-8", className)}>
      {/* drifting colour behind the glass */}
      {[
        "left-[-10%] top-[-20%] bg-violet-600/50",
        "right-[-15%] top-[10%] bg-sky-500/40",
        "bottom-[-25%] left-[25%] bg-fuchsia-500/35",
      ].map((c, i) => (
        <motion.div
          key={c}
          aria-hidden="true"
          className={cn("absolute -z-10 size-72 rounded-full blur-3xl", c)}
          animate={reduce ? undefined : { x: [0, 30, -20, 0], y: [0, -20, 25, 0] }}
          transition={{ duration: 14 + i * 3, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      <div className="mx-auto flex max-w-xl flex-col">
        <AnimatePresence initial={false}>
          {messages.length === 0 && (
            <motion.div key="hello" exit={{ opacity: 0, height: 0 }} className="pb-6 pt-4 text-center">
              <h3 className="text-2xl font-medium tracking-tight">{greeting}</h3>
              <p className="mt-1.5 text-sm text-white/50">{hint}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {(messages.length > 0 || thinking) && (
          <div ref={list} aria-live="polite" className="mb-4 grid max-h-64 gap-2 overflow-y-auto pr-1">
            {messages.map((m, i) => (
              <motion.p
                key={i}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
                className={cn("max-w-[85%] rounded-2xl px-3.5 py-2 text-sm", m.role === "user" ? "justify-self-end bg-white text-neutral-900" : "justify-self-start border border-white/10 bg-white/10")}
              >
                {m.text}
              </motion.p>
            ))}
            {thinking && (
              <p className="inline-flex items-center gap-1 justify-self-start rounded-2xl border border-white/10 bg-white/10 px-3.5 py-3" aria-label="Thinking">
                {[0, 1, 2].map((d) => (
                  <motion.span key={d} className="size-1.5 rounded-full bg-white/70" animate={reduce ? undefined : { opacity: [0.3, 1, 0.3], y: [0, -2, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }} />
                ))}
              </p>
            )}
          </div>
        )}

        <div className="relative rounded-2xl border border-white/15 bg-white/[0.07] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur-xl">
          <AnimatePresence>
            {open && (
              <motion.ul
                id={listId}
                role="listbox"
                aria-label="Commands"
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-x-0 bottom-full mb-2 overflow-hidden rounded-2xl border border-white/15 bg-neutral-900/90 p-1.5 backdrop-blur-xl"
              >
                {matches.map((c, i) => (
                  <li
                    key={c.id}
                    id={`${listId}-${c.id}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseDown={(e) => { e.preventDefault(); pick(c); }}
                    onMouseEnter={() => setActive(i)}
                    className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm", i === active ? "bg-white/10" : "")}
                  >
                    {c.icon ? <c.icon className="size-4 text-white/70" aria-hidden="true" /> : <Sparkles className="size-4 text-white/70" aria-hidden="true" />}
                    <span className="font-medium">{c.label}</span>
                    <span className="truncate text-white/45">{c.description}</span>
                    <span className="ml-auto font-mono text-xs text-white/35">/{c.id}</span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>

          <textarea
            ref={area}
            value={text}
            onChange={(e) => { setText(e.target.value); setActive(0); }}
            onKeyDown={onKey}
            rows={1}
            placeholder={placeholder}
            aria-label="Message"
            aria-controls={open ? listId : undefined}
            aria-activedescendant={open ? `${listId}-${matches[Math.min(active, matches.length - 1)]?.id}` : undefined}
            className="block w-full resize-none bg-transparent px-4 pb-2 pt-4 text-[15px] text-white outline-none placeholder:text-white/40"
          />
          <div className="flex items-center justify-between gap-2 px-3 pb-3">
            <span className="text-xs text-white/35">Enter to send, Shift + Enter for a new line</span>
            <motion.button
              type="button"
              onClick={() => void send()}
              disabled={!text.trim() || thinking}
              aria-label="Send message"
              whileTap={reduce ? undefined : { scale: 0.92 }}
              className="grid size-9 place-items-center rounded-full bg-white text-neutral-900 transition-opacity disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              {thinking ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ArrowUp className="size-4" aria-hidden="true" />}
            </motion.button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {commands.slice(0, 4).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => pick(c)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              {c.icon && <c.icon className="size-3.5" aria-hidden="true" />}
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
