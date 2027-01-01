"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  Bot,
  BrainCog,
  Check,
  ChevronDown,
  FileText,
  Globe,
  Paperclip,
  PenLine,
  Square,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export type PromptMode = "search" | "think" | "canvas";

export interface PromptModel {
  id: string;
  name: string;
  note: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  mode?: PromptMode | null;
  files?: string[];
}

export interface PromptPayload {
  text: string;
  mode: PromptMode | null;
  model: PromptModel;
  files: File[];
}

export interface ThinkingModePromptBoxProps {
  /** Messages shown above the input when the box first renders. */
  initialMessages?: ChatMessage[];
  models?: PromptModel[];
  placeholder?: string;
  /** Called on every send. Return a string to stream it back as the reply. */
  onSend?: (payload: PromptPayload) => string | void | Promise<string | void>;
  /** Fallback reply used when onSend returns nothing. */
  fallbackReply?: (payload: PromptPayload) => string;
  /** Hide the conversation and show the input only. */
  inputOnly?: boolean;
  className?: string;
}

const DEFAULT_MODELS: PromptModel[] = [
  { id: "nova-2", name: "Nova 2", note: "Fast, great for everyday drafts" },
  { id: "nova-2-pro", name: "Nova 2 Pro", note: "Deeper reasoning and long files" },
  { id: "atlas-mini", name: "Atlas Mini", note: "Cheapest, quick answers" },
];

const MODES: { id: PromptMode; label: string; icon: typeof Globe; tone: string }[] = [
  { id: "search", label: "Search", icon: Globe, tone: "text-chart-3 bg-chart-3/12 border-chart-3/40" },
  { id: "think", label: "Think", icon: BrainCog, tone: "text-chart-2 bg-chart-2/12 border-chart-2/40" },
  { id: "canvas", label: "Canvas", icon: PenLine, tone: "text-chart-4 bg-chart-4/14 border-chart-4/45" },
];

const PLACEHOLDERS: Record<PromptMode | "none", string> = {
  none: "Ask anything, or drop a file in...",
  search: "Search the web for...",
  think: "Think it through step by step...",
  canvas: "Describe what to draft on the canvas...",
};

function defaultReply({ text, mode, model }: PromptPayload) {
  const topic = text.length > 60 ? `${text.slice(0, 57)}...` : text;
  if (mode === "search")
    return `I checked 6 recent sources about "${topic}". The short version: most teams see results within the first two weeks, and the biggest wins come from fixing the slowest step first. Want the links grouped by source?`;
  if (mode === "think")
    return `Let me reason about "${topic}". First, what is fixed and what can change. Second, which option is cheapest to try. Third, how we would know it worked. Based on that, I would start small, measure for one week, then decide.`;
  if (mode === "canvas")
    return `Opened a canvas draft for "${topic}" with an outline, three sections and a closing summary. You can edit any block directly, or ask me to rewrite one.`;
  return `${model.name} here. On "${topic}": here is a clear first answer, and I can go deeper on any part of it if you tell me which piece matters most.`;
}

const DEFAULT_MESSAGES: ChatMessage[] = [
  { id: "m1", role: "user", text: "Summarise the Q3 churn report in three bullets." },
  {
    id: "m2",
    role: "assistant",
    text: "1. Churn fell from 4.1% to 3.2%, mostly in the Starter plan. 2. Accounts that finished onboarding were 2.4x more likely to stay. 3. Price was the top exit reason for teams under five seats.",
  },
];

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ModelPicker({
  models,
  value,
  onChange,
}: {
  models: PromptModel[];
  value: PromptModel;
  onChange: (m: PromptModel) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    optionRefs.current[active]?.focus();
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, active]);

  const openMenu = () => {
    setActive(Math.max(0, models.findIndex((m) => m.id === value.id)));
    setOpen(true);
  };

  const onListKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % models.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + models.length) % models.length);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openMenu();
          }
        }}
        className="inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        {value.name}
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={listId}
            role="listbox"
            aria-label="Choose a model"
            onKeyDown={onListKey}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute bottom-full left-0 z-20 mb-2 w-64 origin-bottom-left rounded-2xl border bg-popover p-1.5 text-popover-foreground shadow-xl"
          >
            {models.map((m, i) => {
              const selected = m.id === value.id;
              return (
                <button
                  key={m.id}
                  ref={(el) => {
                    optionRefs.current[i] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  tabIndex={i === active ? 0 : -1}
                  onClick={() => {
                    onChange(m);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-start gap-2 rounded-xl px-3 py-2 text-left outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{m.name}</span>
                    <span className="block text-xs text-muted-foreground">{m.note}</span>
                  </span>
                  {selected && <Check className="mt-0.5 size-4 shrink-0" aria-hidden />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-1.5 rounded-full bg-muted-foreground"
          animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}

/** A chat prompt box with an auto-growing input, Search / Think / Canvas modes, a model picker, attachments and a streamed reply. */
export default function ThinkingModePromptBox({
  initialMessages = DEFAULT_MESSAGES,
  models = DEFAULT_MODELS,
  placeholder,
  onSend,
  fallbackReply = defaultReply,
  inputOnly = false,
  className,
}: ThinkingModePromptBoxProps) {
  const reduce = useReducedMotion();
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [value, setValue] = useState("");
  const [mode, setMode] = useState<PromptMode | null>(null);
  const [model, setModel] = useState<PromptModel>(models[0] ?? DEFAULT_MODELS[0]);
  const [files, setFiles] = useState<File[]>([]);
  const [pending, setPending] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);

  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const delayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const counter = useRef(0);
  const inputId = useId();

  const busy = pending || streamingId !== null;
  const canSend = !busy && (value.trim().length > 0 || files.length > 0);

  // Grow the textarea with its content, up to a max height.
  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, pending, reduce]);

  useEffect(
    () => () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (delayRef.current) clearTimeout(delayRef.current);
    },
    [],
  );

  const nextId = () => {
    counter.current += 1;
    return `msg-${counter.current}`;
  };

  const stop = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (delayRef.current) clearTimeout(delayRef.current);
    timerRef.current = null;
    delayRef.current = null;
    setStreamingId(null);
    setPending(false);
  };

  const stream = (full: string) => {
    const id = nextId();
    const words = full.split(/(\s+)/);
    setPending(false);
    if (reduce) {
      setMessages((m) => [...m, { id, role: "assistant", text: full }]);
      return;
    }
    setMessages((m) => [...m, { id, role: "assistant", text: "" }]);
    setStreamingId(id);
    let i = 0;
    timerRef.current = setInterval(() => {
      i += 2;
      const text = words.slice(0, i).join("");
      setMessages((m) => m.map((msg) => (msg.id === id ? { ...msg, text } : msg)));
      if (i >= words.length) {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = null;
        setStreamingId(null);
      }
    }, 45);
  };

  const send = async () => {
    if (!canSend) return;
    const payload: PromptPayload = { text: value.trim(), mode, model, files };
    setMessages((m) => [
      ...m,
      { id: nextId(), role: "user", text: payload.text, mode, files: files.map((f) => f.name) },
    ]);
    setValue("");
    setFiles([]);
    setPending(true);
    let reply: string | void = undefined;
    try {
      reply = await onSend?.(payload);
    } catch {
      reply = "Something went wrong sending that. Please try again.";
    }
    const text = typeof reply === "string" && reply.trim() ? reply : fallbackReply(payload);
    if (onSend && typeof reply === "string") {
      stream(text);
    } else {
      delayRef.current = setTimeout(() => {
        delayRef.current = null;
        stream(text);
      }, mode === "think" ? 1100 : 600);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send();
    }
  };

  return (
    <div className={cn("mx-auto flex w-full max-w-2xl flex-col gap-4", className)}>
      {!inputOnly && (
        <div
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-label="Conversation"
          className="flex h-72 flex-col gap-4 overflow-y-auto rounded-3xl border bg-card p-4 sm:h-80 sm:p-5"
        >
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className={cn("flex gap-3", msg.role === "user" ? "justify-end" : "justify-start")}
              >
                {msg.role === "assistant" && (
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-background">
                    <Bot className="size-4" aria-hidden />
                  </span>
                )}
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    msg.role === "user"
                      ? "rounded-br-md bg-primary text-primary-foreground"
                      : "rounded-bl-md border bg-background text-foreground",
                  )}
                >
                  {msg.mode && (
                    <span className="mb-1 block text-[11px] font-medium tracking-wide uppercase opacity-70">
                      {MODES.find((m) => m.id === msg.mode)?.label} mode
                    </span>
                  )}
                  <span className="whitespace-pre-wrap">{msg.text}</span>
                  {msg.id === streamingId && (
                    <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-current" aria-hidden />
                  )}
                  {msg.files && msg.files.length > 0 && (
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      {msg.files.map((f) => (
                        <span key={f} className="inline-flex items-center gap-1 rounded-md bg-background/15 px-1.5 py-0.5 text-xs">
                          <FileText className="size-3" aria-hidden /> {f}
                        </span>
                      ))}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
            {pending && (
              <motion.div
                key="pending"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3"
              >
                <span className="grid size-7 place-items-center rounded-full bg-foreground text-background">
                  <Bot className="size-4" aria-hidden />
                </span>
                <span className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md border bg-background px-4 py-3 text-xs text-muted-foreground">
                  {mode === "think" ? "Thinking" : mode === "search" ? "Searching" : "Writing"}
                  <TypingDots />
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        className={cn(
          "rounded-3xl border bg-card p-2 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.35)] transition-colors focus-within:border-foreground/30",
        )}
      >
        <AnimatePresence initial={false}>
          {files.length > 0 && (
            <motion.ul
              initial={reduce ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              className="flex flex-wrap gap-2 overflow-hidden px-2 pt-2"
              aria-label="Attached files"
            >
              {files.map((f, i) => (
                <li
                  key={`${f.name}-${i}`}
                  className="inline-flex max-w-full items-center gap-2 rounded-xl border bg-background py-1.5 pr-1.5 pl-2.5 text-xs"
                >
                  <FileText className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="max-w-40 truncate font-medium">{f.name}</span>
                  <span className="text-muted-foreground">{formatSize(f.size)}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${f.name}`}
                    onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}
                    className="grid size-5 place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        <label htmlFor={inputId} className="sr-only">
          Message
        </label>
        <textarea
          id={inputId}
          ref={textRef}
          rows={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          maxLength={4000}
          placeholder={placeholder ?? PLACEHOLDERS[mode ?? "none"]}
          className="block max-h-[200px] min-h-[52px] w-full resize-none bg-transparent px-3 pt-3 pb-1 text-[15px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />

        <div className="flex items-center gap-1 px-1 pt-1">
          <input
            ref={fileRef}
            type="file"
            multiple
            className="hidden"
            tabIndex={-1}
            onChange={(e) => {
              const picked = Array.from(e.target.files ?? []);
              if (picked.length) setFiles((cur) => [...cur, ...picked].slice(0, 6));
              e.target.value = "";
            }}
          />
          <button
            type="button"
            aria-label="Attach files"
            onClick={() => fileRef.current?.click()}
            className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Paperclip className="size-4" aria-hidden />
          </button>

          <div className="mx-0.5 h-5 w-px shrink-0 bg-border" aria-hidden />

          <div role="group" aria-label="Prompt mode" className="flex min-w-0 items-center gap-1">
            {MODES.map((m) => {
              const on = mode === m.id;
              const Icon = m.icon;
              return (
                <motion.button
                  key={m.id}
                  type="button"
                  layout={!reduce}
                  aria-pressed={on}
                  aria-label={m.label}
                  onClick={() => {
                    setMode(on ? null : m.id);
                    textRef.current?.focus();
                  }}
                  transition={{ type: "spring", stiffness: 500, damping: 34 }}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center gap-1.5 overflow-hidden rounded-full border px-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    on ? m.tone : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <motion.span
                    animate={on && !reduce ? { rotate: [0, -14, 10, 0] } : { rotate: 0 }}
                    transition={{ duration: 0.45 }}
                    className="grid place-items-center"
                  >
                    <Icon className="size-4" aria-hidden />
                  </motion.span>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span
                        initial={reduce ? { opacity: 0 } : { opacity: 0, width: 0 }}
                        animate={reduce ? { opacity: 1 } : { opacity: 1, width: "auto" }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, width: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        {m.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1">
            <div className="hidden sm:block">
              <ModelPicker models={models} value={model} onChange={setModel} />
            </div>
            {busy ? (
              <button
                type="button"
                aria-label="Stop generating"
                onClick={stop}
                className="grid size-9 place-items-center rounded-full bg-foreground text-background outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Square className="size-3.5 fill-current" aria-hidden />
              </button>
            ) : (
              <motion.button
                type="submit"
                aria-label="Send message"
                disabled={!canSend}
                whileTap={reduce ? undefined : { scale: 0.9 }}
                className={cn(
                  "grid size-9 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  canSend ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                <ArrowUp className="size-4" aria-hidden />
              </motion.button>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 px-2.5 pt-1.5 pb-0.5 text-[11px] text-muted-foreground">
          <span className="sm:hidden">
            <ModelPicker models={models} value={model} onChange={setModel} />
          </span>
          <span className="hidden sm:inline">
            <kbd className="font-sans font-medium text-foreground/80">Enter</kbd> to send,{" "}
            <kbd className="font-sans font-medium text-foreground/80">Shift + Enter</kbd> for a new line
          </span>
          <span className="tabular-nums">{value.length} / 4000</span>
        </div>
      </form>
    </div>
  );
}
