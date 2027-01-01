"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Check, ChevronDown, Paperclip, RotateCcw, Sparkles, Square, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ComposerModel {
  id: string;
  name: string;
  note: string;
}

export interface PromptComposerInputProps {
  models?: ComposerModel[];
  suggestions?: string[];
  placeholder?: string;
  /** Attachment chips shown when the paperclip is pressed, in order. */
  sampleAttachments?: string[];
  /** Builds the simulated reply for a prompt. */
  getReply?: (prompt: string, model: ComposerModel) => string;
  /** Characters revealed per tick while "streaming". */
  speed?: number;
  maxLength?: number;
  onSubmit?: (prompt: string, model: ComposerModel, attachments: string[]) => void;
  className?: string;
}

interface Turn {
  id: number;
  prompt: string;
  attachments: string[];
  reply: string;
  shown: number;
  model: string;
}

const DEFAULT_MODELS: ComposerModel[] = [
  { id: "swift", name: "Swift 2", note: "Fast answers for everyday tasks" },
  { id: "atlas", name: "Atlas Pro", note: "Deeper reasoning, a bit slower" },
  { id: "muse", name: "Muse", note: "Tuned for writing and tone" },
];

const DEFAULT_SUGGESTIONS = [
  "Plan a 3-day trip to Lisbon",
  "Explain React Server Components simply",
  "Write a friendly late-payment reminder",
];

const DEFAULT_ATTACHMENTS = ["q3-report.pdf", "brand-guide.png", "notes.md"];

function defaultReply(prompt: string, model: ComposerModel) {
  const p = prompt.toLowerCase();
  if (p.includes("lisbon"))
    return "Day 1: Alfama at sunrise, lunch at Time Out Market, sunset at Miradouro da Graça. Day 2: tram 28 to Belém for the monastery and pastéis. Day 3: a day trip to Sintra; take the 9:11 train to beat the crowds.";
  if (p.includes("server components"))
    return "Server Components run on the server and send finished HTML plus a tiny description of the UI, so no JavaScript for them reaches the browser. Use them for data fetching and static parts; add \"use client\" only where you need state or events.";
  if (p.includes("payment") || p.includes("reminder"))
    return "Hi Sam, a quick note that invoice #1042 for $1,280 was due last Friday. If it has already gone out, thank you and please ignore this. Otherwise, could you let me know when to expect it? Happy to resend the invoice.";
  return `Here is a first pass from ${model.name}. I would break "${prompt.slice(0, 60)}" into three parts: what you want to achieve, what you already have, and the smallest next step. Tell me which part to expand and I will go deeper.`;
}

/** A playful AI prompt box: model picker, attachments, suggestion chips, Enter to send and a streamed reply you can stop or reset. */
export default function PromptComposerInput({
  models = DEFAULT_MODELS,
  suggestions = DEFAULT_SUGGESTIONS,
  placeholder = "Ask anything…",
  sampleAttachments = DEFAULT_ATTACHMENTS,
  getReply = defaultReply,
  speed = 3,
  maxLength = 2000,
  onSubmit,
  className,
}: PromptComposerInputProps) {
  const [value, setValue] = useState("");
  const [model, setModel] = useState(models[0]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [streaming, setStreaming] = useState(false);
  const reduce = useReducedMotion();
  const base = useId();
  const taRef = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setStreaming(false);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menuOpen]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns]);

  const resize = () => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 180)}px`;
  };

  const send = (text = value) => {
    const prompt = text.trim();
    if (!prompt || streaming) return;
    const reply = getReply(prompt, model);
    const id = nextId.current++;
    onSubmit?.(prompt, model, attachments);
    setTurns((t) => [...t, { id, prompt, attachments, reply, shown: reduce ? reply.length : 0, model: model.name }]);
    setValue("");
    setAttachments([]);
    requestAnimationFrame(resize);
    if (reduce) return;
    setStreaming(true);
    let shown = 0;
    timer.current = setInterval(() => {
      shown = Math.min(reply.length, shown + speed);
      const value = shown;
      setTurns((all) => all.map((t) => (t.id === id ? { ...t, shown: value } : t)));
      if (shown >= reply.length) stop();
    }, 18);
  };

  const reset = () => {
    stop();
    setTurns([]);
    setValue("");
    setAttachments([]);
    taRef.current?.focus();
  };

  const addAttachment = () => {
    const next = sampleAttachments.find((a) => !attachments.includes(a));
    if (next) setAttachments((a) => [...a, next]);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    } else if (e.key === "Escape" && streaming) {
      e.preventDefault();
      stop();
    }
  };

  const canSend = value.trim().length > 0 && !streaming;

  return (
    <div className={cn("mx-auto flex w-full max-w-2xl flex-col gap-4 p-4", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="size-4" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold">Assistant</p>
            <p className="text-xs text-muted-foreground">{streaming ? "Thinking…" : `${turns.length} message${turns.length === 1 ? "" : "s"}`}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={reset}
          disabled={!turns.length && !value}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
        >
          <RotateCcw className="size-3.5" aria-hidden /> New chat
        </button>
      </div>

      <div ref={logRef} role="log" aria-live="polite" aria-label="Conversation" className="flex max-h-80 min-h-40 flex-col gap-4 overflow-y-auto rounded-3xl border bg-muted/40 p-4">
        {turns.length === 0 ? (
          <div className="m-auto flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-muted-foreground">Try one of these to get started</p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-full border bg-background px-3 py-1.5 text-sm shadow-xs outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {turns.map((t) => (
              <motion.div
                key={t.id}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col gap-2"
              >
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm text-primary-foreground">
                  {t.prompt}
                  {t.attachments.length > 0 && (
                    <span className="mt-1 block text-xs opacity-70">
                      <Paperclip className="mr-1 inline size-3" aria-hidden />
                      {t.attachments.join(", ")}
                    </span>
                  )}
                </div>
                <div className="max-w-[90%] rounded-2xl rounded-bl-md border bg-card px-3.5 py-2.5 text-sm leading-relaxed text-card-foreground shadow-xs">
                  <span className="mb-1 block text-[11px] font-medium text-muted-foreground">{t.model}</span>
                  {t.reply.slice(0, t.shown)}
                  {t.shown < t.reply.length && (
                    <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-foreground/70" aria-hidden />
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="rounded-3xl border bg-card p-2 text-card-foreground shadow-sm transition-shadow focus-within:shadow-md focus-within:ring-2 focus-within:ring-ring/40"
      >
        <AnimatePresence initial={false}>
          {attachments.length > 0 && (
            <motion.ul
              initial={reduce ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              className="flex flex-wrap gap-1.5 overflow-hidden px-2 pt-1"
            >
              {attachments.map((a) => (
                <li key={a} className="inline-flex items-center gap-1 rounded-lg border bg-muted py-1 pr-1 pl-2 text-xs">
                  <Paperclip className="size-3 text-muted-foreground" aria-hidden />
                  {a}
                  <button
                    type="button"
                    aria-label={`Remove ${a}`}
                    onClick={() => setAttachments((all) => all.filter((x) => x !== a))}
                    className="grid size-5 place-items-center rounded-md outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        <label htmlFor={`${base}-ta`} className="sr-only">
          Message
        </label>
        <textarea
          id={`${base}-ta`}
          ref={taRef}
          rows={2}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => {
            setValue(e.target.value);
            resize();
          }}
          onKeyDown={onKeyDown}
          className="block w-full resize-none bg-transparent px-3 py-2 text-[15px] outline-none placeholder:text-muted-foreground"
        />

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={addAttachment}
              disabled={attachments.length >= sampleAttachments.length}
              aria-label="Attach a file"
              className="grid size-9 place-items-center rounded-xl text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            >
              <Paperclip className="size-4" aria-hidden />
            </button>

            <div ref={menuRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={menuOpen}
                aria-controls={`${base}-models`}
                onClick={() => setMenuOpen((o) => !o)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setMenuOpen(false);
                }}
                className="inline-flex h-9 items-center gap-1 rounded-xl px-2.5 text-sm font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                {model.name}
                <ChevronDown className={cn("size-3.5 text-muted-foreground transition-transform", menuOpen && "rotate-180")} aria-hidden />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.ul
                    id={`${base}-models`}
                    role="listbox"
                    aria-label="Model"
                    initial={reduce ? false : { opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bottom-full left-0 z-20 mb-2 w-60 rounded-2xl border bg-popover p-1.5 text-popover-foreground shadow-lg"
                  >
                    {models.map((m) => (
                      <li key={m.id} role="option" aria-selected={m.id === model.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setModel(m);
                            setMenuOpen(false);
                            taRef.current?.focus();
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") setMenuOpen(false);
                          }}
                          className="flex w-full items-start gap-2 rounded-xl px-2.5 py-2 text-left outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="flex-1">
                            <span className="block text-sm font-medium">{m.name}</span>
                            <span className="block text-xs text-muted-foreground">{m.note}</span>
                          </span>
                          {m.id === model.id && <Check className="mt-0.5 size-4" aria-hidden />}
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">
              {value.length}/{maxLength}
            </span>
            {streaming ? (
              <button
                type="button"
                onClick={stop}
                aria-label="Stop generating"
                className="grid size-9 place-items-center rounded-xl bg-foreground text-background outline-none transition-transform active:scale-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <Square className="size-3.5 fill-current" aria-hidden />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground outline-none transition-all active:scale-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:bg-muted disabled:text-muted-foreground"
              >
                <ArrowUp className="size-4" aria-hidden />
              </button>
            )}
          </div>
        </div>
      </form>
      <p className="text-center text-xs text-muted-foreground">Enter to send · Shift + Enter for a new line · Esc to stop</p>
    </div>
  );
}
