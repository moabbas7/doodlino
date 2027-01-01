"use client";

import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Contact {
  name: string;
  email: string;
  avatar?: string;
}

export interface RecipientChipFieldProps {
  label: string;
  contacts: Contact[];
  defaultValue?: string[];
  /** Called with every address in the field, wrong ones included. */
  onChange?: (emails: string[]) => void;
  placeholder?: string;
  className?: string;
}

const valid = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
const HUES = ["#6d5bd0", "#c2477f", "#c26a1d", "#2374b8", "#55606e"];
const hue = (s: string) => HUES[[...s].reduce((n, c) => n + c.charCodeAt(0), 0) % HUES.length];

function Face({ contact, email, className }: { contact?: Contact; email: string; className?: string }) {
  if (contact?.avatar)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={contact.avatar} alt="" className={cn("rounded-full object-cover", className)} />;
  return (
    <span aria-hidden="true" style={{ background: hue(email) }} className={cn("grid place-items-center rounded-full text-[11px] font-semibold uppercase text-white", className)}>
      {(contact?.name ?? email)[0]}
    </span>
  );
}

/**
 * The "To" field of a mail app. Type to search your contacts, paste a whole list of addresses at
 * once, and an address with a typo stays in the field, marked, until it is fixed or removed.
 * Backspace first selects the last person, then removes them; the arrow keys walk along the row.
 */
export default function RecipientChipField({ label, contacts, defaultValue = [], onChange, placeholder = "Name or email", className }: RecipientChipFieldProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const input = useRef<HTMLInputElement>(null);
  const [emails, setEmails] = useState(defaultValue);
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [said, setSaid] = useState("");

  const known = (email: string) => contacts.find((c) => c.email.toLowerCase() === email.toLowerCase());
  const q = text.trim().toLowerCase();
  const options = q ? contacts.filter((c) => !emails.includes(c.email) && `${c.name} ${c.email}`.toLowerCase().includes(q)).slice(0, 5) : [];
  const open = focused && options.length > 0;
  const wrong = emails.filter((e) => !valid(e)).length;

  const save = (next: string[]) => {
    setEmails(next);
    onChange?.(next);
  };
  const add = (list: string[]) => {
    const fresh = [...new Set(list.map((s) => s.trim()).filter(Boolean))].filter((e) => !emails.includes(e));
    if (fresh.length) {
      save([...emails, ...fresh]);
      setSaid(fresh.length === 1 ? `${known(fresh[0])?.name ?? fresh[0]} added` : `${fresh.length} people added`);
    }
    setText("");
    setActive(0);
    setPicked(null);
  };
  const remove = (i: number) => {
    setSaid(`${known(emails[i])?.name ?? emails[i]} removed`);
    save(emails.filter((_, n) => n !== i));
    setPicked(null);
    input.current?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const atStart = !text;
    if (open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    } else if (e.key === "Enter" || (e.key === "Tab" && open) || ((e.key === "," || e.key === ";") && text)) {
      if (!text.trim()) return;
      e.preventDefault();
      add([open && e.key !== "," && e.key !== ";" ? options[active].email : text]);
    } else if (e.key === "Escape") {
      setPicked(null);
      setText("");
    } else if ((e.key === "Backspace" || e.key === "Delete") && atStart && emails.length) {
      e.preventDefault();
      if (picked === null) setPicked(emails.length - 1);
      else remove(picked);
    } else if (e.key === "ArrowLeft" && atStart && emails.length) {
      setPicked((p) => Math.max(0, (p ?? emails.length) - 1));
    } else if (e.key === "ArrowRight" && picked !== null) {
      setPicked((p) => (p === null || p >= emails.length - 1 ? null : p + 1));
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const list = e.clipboardData.getData("text").split(/[\s,;]+/).map((s) => s.replace(/^<|>$/g, ""));
    if (list.filter((s) => s.includes("@")).length < 2) return;
    e.preventDefault();
    add(list.filter((s) => s.includes("@")));
  };

  return (
    <div className={cn("relative w-full", className)}>
      <div
        onClick={(e) => e.target === e.currentTarget && input.current?.focus()}
        className="flex min-h-14 cursor-text flex-wrap items-center gap-1.5 rounded-2xl border bg-background p-2.5 pl-4 transition-shadow focus-within:border-foreground/40 focus-within:ring-4 focus-within:ring-foreground/5"
      >
        <label htmlFor={id} className="mr-1 text-sm text-muted-foreground">
          {label}
        </label>
        <ul className="contents" aria-label={`${label}: ${emails.length} people`}>
          <AnimatePresence initial={false} mode="popLayout">
            {emails.map((email, i) => {
              const c = known(email);
              const ok = valid(email);
              return (
                <motion.li
                  key={email}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 520, damping: 34 }}
                  title={email}
                  className={cn(
                    "flex h-8 max-w-full items-center gap-1.5 rounded-full border py-1 pl-1 pr-1 text-sm",
                    ok ? "bg-muted" : "border-destructive/50 bg-destructive/10 text-destructive",
                    picked === i && "border-foreground bg-foreground text-background",
                  )}
                >
                  {ok ? <Face contact={c} email={email} className="size-6 shrink-0" /> : <TriangleAlert className="ml-1.5 size-4 shrink-0" aria-label="Not a complete address:" />}
                  <span className="truncate">{c?.name ?? email}</span>
                  <button type="button" onClick={() => remove(i)} aria-label={`Remove ${c?.name ?? email}`} className="grid size-6 shrink-0 place-items-center rounded-full opacity-60 hover:bg-foreground/10 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        <input
          ref={input}
          id={id}
          value={text}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open ? `${id}-o${active}` : undefined}
          aria-describedby={`${id}-note`}
          autoComplete="off"
          spellCheck={false}
          placeholder={emails.length ? "" : placeholder}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
            setPicked(null);
          }}
          onKeyDown={onKey}
          onPaste={onPaste}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            setPicked(null);
            if (valid(text.trim())) add([text]);
          }}
          className="h-8 min-w-28 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
        />
      </div>

      <p id={`${id}-note`} className={cn("mt-2 px-4 text-sm", wrong ? "text-destructive" : "text-muted-foreground")}>
        {wrong ? `${wrong} ${wrong === 1 ? "address looks" : "addresses look"} incomplete` : "Paste a list to add everyone at once"}
      </p>
      <span role="status" className="sr-only">
        {said}
      </span>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={`${id}-list`}
            role="listbox"
            aria-label="Contacts"
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-x-0 top-full z-20 -mt-5 overflow-hidden rounded-2xl border bg-popover p-1.5 shadow-xl shadow-black/10"
          >
            {options.map((c, i) => (
              <li
                key={c.email}
                id={`${id}-o${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  add([c.email]);
                }}
                onMouseMove={() => setActive(i)}
                className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-sm", i === active && "bg-accent")}
              >
                <Face contact={c} email={c.email} className="size-8 shrink-0" />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{c.name}</span>
                  <span className="block truncate text-muted-foreground">{c.email}</span>
                </span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
