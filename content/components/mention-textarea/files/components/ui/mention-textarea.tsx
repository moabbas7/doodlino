"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AtSign } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MentionPerson {
  /** Written after the @, without spaces. */
  handle: string;
  name: string;
  role?: string;
  avatar?: string;
}

export interface MentionTextareaProps {
  people: MentionPerson[];
  label: string;
  placeholder?: string;
  defaultValue?: string;
  /** Text on the send button. */
  action?: string;
  /** Gets the text and everybody mentioned in it. */
  onSend?: (text: string, mentioned: MentionPerson[]) => void;
  className?: string;
}

/**
 * A comment box with mentions. Type @ and a list opens right under the cursor; names you pick stay
 * highlighted while you go on writing, and the box says who will be told. It grows with the text,
 * and Ctrl or ⌘ with Enter sends.
 */
export default function MentionTextarea({ people, label, placeholder = "Write a comment. Type @ to mention someone", defaultValue = "", action = "Comment", onSend, className }: MentionTextareaProps) {
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(defaultValue);
  /** Where the open @ stands and what has been typed after it. */
  const [ask, setAsk] = useState<{ at: number; q: string } | null>(null);
  const [active, setActive] = useState(0);

  const found = ask ? people.filter((p) => `${p.handle} ${p.name}`.toLowerCase().includes(ask.q.toLowerCase())).slice(0, 5) : [];
  const open = found.length > 0;
  const pattern = new RegExp(`@(?:${people.map((p) => p.handle.replace(/[^\w-]/g, "")).join("|")})(?![\\w-])`, "gi");
  const mentioned = people.filter((p) => [...text.matchAll(pattern)].some((m) => m[0].slice(1).toLowerCase() === p.handle.toLowerCase()));

  const look = (value: string, caret: number) => {
    const m = /(?:^|\s)@([\w-]*)$/.exec(value.slice(0, caret));
    setAsk(m ? { at: caret - m[1].length - 1, q: m[1] } : null);
    setActive(0);
  };
  const put = (p: MentionPerson) => {
    if (!ask) return;
    const end = ask.at + 1 + ask.q.length;
    const next = `${text.slice(0, ask.at)}@${p.handle} ${text.slice(end).replace(/^ /, "")}`;
    const caret = ask.at + p.handle.length + 2;
    setText(next);
    setAsk(null);
    requestAnimationFrame(() => {
      area.current?.focus();
      area.current?.setSelectionRange(caret, caret);
    });
  };
  const send = () => {
    if (!text.trim()) return;
    onSend?.(text.trim(), mentioned);
    setText("");
    setAsk(null);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      return send();
    }
    if (!open) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      put(found[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setAsk(null);
    }
  };

  /** Keeps the list inside the box when the cursor is near its right edge. */
  const nudge = (el: HTMLSpanElement | null) => {
    if (!el) return;
    const box = el.closest("[data-box]")!.getBoundingClientRect();
    const over = el.getBoundingClientRect().right - box.right + 12;
    if (over > 0) el.style.marginLeft = `${-over}px`;
  };

  const list = (
    <span className="relative">
      <span ref={nudge} id={`${id}-list`} role="listbox" aria-label="People" className="pointer-events-auto absolute left-0 top-6 z-20 block w-64 overflow-hidden rounded-xl border bg-popover p-1 text-sm text-popover-foreground shadow-xl shadow-black/15 duration-150 animate-in fade-in slide-in-from-top-1 motion-reduce:animate-none">
        {found.map((p, i) => (
          <span
            key={p.handle}
            id={`${id}-o${i}`}
            role="option"
            aria-selected={i === active}
            onMouseDown={(e) => {
              e.preventDefault();
              put(p);
            }}
            onMouseMove={() => setActive(i)}
            className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg p-2 leading-tight", i === active && "bg-accent")}
          >
            {p.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.avatar} alt="" className="size-8 rounded-full object-cover" />
            ) : (
              <span className="grid size-8 place-items-center rounded-full bg-muted font-semibold">{p.name[0]}</span>
            )}
            <span className="min-w-0">
              <span className="block truncate font-medium">{p.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{p.role ?? `@${p.handle}`}</span>
            </span>
          </span>
        ))}
      </span>
    </span>
  );

  // The same text once more on top, invisible except for the marks behind the names.
  const layer: ReactNode[] = [];
  let last = 0;
  const push = (from: number, to: number, mark: boolean) => {
    const cut = ask && open && ask.at >= from && ask.at < to ? ask.at : null;
    const bits = cut === null ? [text.slice(from, to)] : [text.slice(from, cut), <span key="list">{list}</span>, text.slice(cut, to)];
    layer.push(mark ? <mark key={from} className="rounded-[5px] bg-blue-500/15 text-transparent ring-2 ring-blue-500/15 [box-decoration-break:clone]">{bits}</mark> : <span key={`t${from}`}>{bits}</span>);
  };
  for (const m of text.matchAll(pattern)) {
    if (m.index > last) push(last, m.index, false);
    push(m.index, m.index + m[0].length, true);
    last = m.index + m[0].length;
  }
  push(last, text.length + 1, false);

  const type = "whitespace-pre-wrap break-words px-4 pt-3.5 pb-2 text-base leading-6 sm:text-[15px]";

  return (
    <div data-box="" className={cn("relative w-full rounded-2xl border bg-background transition-shadow focus-within:border-foreground/40 focus-within:ring-4 focus-within:ring-foreground/5", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="grid">
        <textarea
          ref={area}
          id={id}
          rows={3}
          value={text}
          placeholder={placeholder}
          aria-autocomplete="list"
          aria-controls={open ? `${id}-list` : undefined}
          aria-activedescendant={open ? `${id}-o${active}` : undefined}
          onChange={(e) => {
            setText(e.target.value);
            look(e.target.value, e.target.selectionStart);
          }}
          onSelect={(e) => ask && look(e.currentTarget.value, e.currentTarget.selectionStart)}
          onBlur={() => setAsk(null)}
          onKeyDown={onKey}
          className={cn(type, "col-start-1 row-start-1 min-h-24 resize-none overflow-hidden bg-transparent outline-none placeholder:text-muted-foreground")}
        />
        <div className={cn(type, "pointer-events-none col-start-1 row-start-1 text-transparent")}>
          {layer}
          {"\u200b"}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
        <button
          type="button"
          aria-label="Mention someone"
          onClick={() => {
            const el = area.current;
            if (!el) return;
            const at = el.selectionStart;
            const gap = at && !/\s/.test(text[at - 1]) ? " @" : "@";
            const next = text.slice(0, at) + gap + text.slice(at);
            setText(next);
            el.focus();
            requestAnimationFrame(() => {
              el.setSelectionRange(at + gap.length, at + gap.length);
              look(next, at + gap.length);
            });
          }}
          className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <AtSign className="size-[1.125rem]" aria-hidden="true" />
        </button>
        <p role="status" className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
          {mentioned.length > 0 && `${mentioned.map((p) => p.name.split(" ")[0]).join(", ")} will be told`}
        </p>
        <button type="button" disabled={!text.trim()} onClick={send} className="h-9 rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-35">
          {action}
        </button>
      </div>
    </div>
  );
}
