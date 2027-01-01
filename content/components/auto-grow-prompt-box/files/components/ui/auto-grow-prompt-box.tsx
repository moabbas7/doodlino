"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Check, ChevronDown, FileText, Globe, Paperclip, Square, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export interface PromptModel {
  id: string;
  name: string;
  hint?: string;
}

export interface PromptPayload {
  text: string;
  files: File[];
  model: string;
  webSearch: boolean;
}

export interface AutoGrowPromptBoxProps {
  placeholder?: string;
  models?: PromptModel[];
  defaultModel?: string;
  /** Called with the message when the user presses Enter or the send button. */
  onSend?: (payload: PromptPayload) => void;
  /** While true the send button turns into a stop button. */
  streaming?: boolean;
  onStop?: () => void;
  /** Max height in px before the textarea scrolls. */
  maxHeight?: number;
  disabled?: boolean;
  /** Small print below the box. */
  footnote?: string;
  className?: string;
}

const DEFAULT_MODELS: PromptModel[] = [
  { id: "swift", name: "Swift 2", hint: "Fast answers for everyday tasks" },
  { id: "atlas", name: "Atlas Pro", hint: "Deeper reasoning, slower" },
  { id: "lumen", name: "Lumen Mini", hint: "Cheapest, great for drafts" },
];

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * A chat prompt box with an auto-growing textarea, Enter to send and Shift+Enter for a new line,
 * file attachments, a web-search toggle, a model picker and a stop button while a reply streams.
 */
export default function AutoGrowPromptBox({
  placeholder = "Ask anything",
  models = DEFAULT_MODELS,
  defaultModel,
  onSend,
  streaming = false,
  onStop,
  maxHeight = 220,
  disabled = false,
  footnote = "Answers can be wrong. Check important facts.",
  className,
}: AutoGrowPromptBoxProps) {
  const [value, setValue] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [webSearch, setWebSearch] = useState(false);
  const [model, setModel] = useState(defaultModel ?? models[0]?.id ?? "");
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(0);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const uid = useId();
  const listId = `${uid}-models`;

  const current = models.find((m) => m.id === model) ?? models[0];
  const canSend = !disabled && !streaming && (value.trim().length > 0 || files.length > 0);

  // Grow the textarea with its content.
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [value, maxHeight]);

  // Close the model menu on outside click.
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    listRef.current?.focus();
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  const send = () => {
    if (!canSend) return;
    onSend?.({ text: value.trim(), files, model: current?.id ?? model, webSearch });
    setValue("");
    setFiles([]);
    areaRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  const openMenu = () => {
    setActive(Math.max(0, models.findIndex((m) => m.id === model)));
    setMenuOpen(true);
  };

  const choose = (i: number) => {
    const m = models[i];
    if (m) setModel(m.id);
    setMenuOpen(false);
    triggerRef.current?.focus();
  };

  const onMenuKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % models.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + models.length) % models.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(models.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(active);
    } else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      setMenuOpen(false);
      if (e.key === "Escape") triggerRef.current?.focus();
    }
  };

  const iconBtn =
    "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50";

  return (
    <div className={cn("w-full", className)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className={cn(
          "rounded-3xl border border-border bg-card p-2 text-card-foreground shadow-lg shadow-black/5 transition focus-within:ring-2 focus-within:ring-ring/40",
          disabled && "opacity-60",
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
                  className="flex max-w-full items-center gap-2 rounded-xl border border-border bg-muted/60 py-1.5 pr-1.5 pl-2 text-xs"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <FileText className="size-3.5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block max-w-[160px] truncate font-medium">{f.name}</span>
                    <span className="text-muted-foreground">{formatSize(f.size)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}
                    aria-label={`Remove ${f.name}`}
                    className="ml-1 inline-flex size-6 items-center justify-center rounded-full text-muted-foreground hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        <label htmlFor={`${uid}-input`} className="sr-only">
          Message
        </label>
        <textarea
          id={`${uid}-input`}
          ref={areaRef}
          rows={1}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          aria-describedby={`${uid}-hint`}
          className="block max-h-none w-full resize-none bg-transparent px-3 pt-3 pb-2 text-[15px] leading-6 placeholder:text-muted-foreground focus:outline-none"
        />
        <span id={`${uid}-hint`} className="sr-only">
          Press Enter to send, Shift plus Enter for a new line.
        </span>

        <div className="flex items-center gap-1">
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
          <button type="button" className={iconBtn} aria-label="Attach files" disabled={disabled} onClick={() => fileRef.current?.click()}>
            <Paperclip className="size-[18px]" aria-hidden />
          </button>
          <button
            type="button"
            aria-pressed={webSearch}
            disabled={disabled}
            onClick={() => setWebSearch((v) => !v)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              webSearch
                ? "border-primary/30 bg-primary/10 text-foreground"
                : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Globe className="size-4" aria-hidden />
            <span className="hidden sm:inline">Search</span>
          </button>

          <div ref={menuRef} className="relative ml-auto">
            <button
              ref={triggerRef}
              type="button"
              disabled={disabled}
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              aria-controls={listId}
              onClick={() => (menuOpen ? setMenuOpen(false) : openMenu())}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  openMenu();
                }
              }}
              className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span className="sr-only">Model: </span>
              {current?.name}
              <ChevronDown className={cn("size-4 transition-transform", menuOpen && "rotate-180")} aria-hidden />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.ul
                  ref={listRef}
                  id={listId}
                  role="listbox"
                  tabIndex={-1}
                  aria-label="Choose a model"
                  aria-activedescendant={`${uid}-opt-${active}`}
                  onKeyDown={onMenuKey}
                  initial={reduce ? false : { opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 bottom-full z-20 mb-2 w-64 max-w-[calc(100vw-3rem)] origin-bottom-right rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl focus:outline-none"
                >
                  {models.map((m, i) => (
                    <li
                      key={m.id}
                      id={`${uid}-opt-${i}`}
                      role="option"
                      aria-selected={m.id === model}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(i)}
                      className={cn(
                        "flex cursor-pointer items-start gap-2 rounded-xl px-3 py-2 text-sm",
                        i === active && "bg-muted",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{m.name}</span>
                        {m.hint && <span className="block text-xs text-muted-foreground">{m.hint}</span>}
                      </span>
                      {m.id === model && <Check className="mt-0.5 size-4 shrink-0" aria-hidden />}
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {streaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
            >
              <Square className="size-3.5 fill-current" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              aria-label="Send message"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
            >
              <ArrowUp className="size-[18px]" aria-hidden />
            </button>
          )}
        </div>
      </form>
      {footnote && <p className="mt-2 text-center text-xs text-muted-foreground">{footnote}</p>}
    </div>
  );
}
