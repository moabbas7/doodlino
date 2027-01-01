"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SentenceField {
  name: string;
  /** Name of the field for screen readers and for the message when it is missing. */
  label: string;
  type?: "text" | "email" | "number" | "date" | "select";
  /** Shown while it is empty. */
  hint: string;
  options?: string[];
  optional?: boolean;
  value?: string;
}
export interface SentenceBuilderFormProps {
  /** Words and fields in the order they are read. A line break is "\n". */
  sentence: (string | SentenceField)[];
  action: string;
  onSubmit: (values: Record<string, string>) => void | Promise<void>;
  /** Takes the place of the form once it is sent. */
  done: (values: Record<string, string>) => ReactNode;
  className?: string;
}

const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

/**
 * A form that reads as a sentence. Every blank grows with what is written into it, and the ones
 * left open are named, so the reader always knows what is missing.
 */
export default function SentenceBuilderForm({ sentence, action, onSubmit, done, className }: SentenceBuilderFormProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const form = useRef<HTMLFormElement>(null);
  const fields = sentence.filter((s): s is SentenceField => typeof s !== "string");
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.name, f.value ?? ""])));
  const [tried, setTried] = useState(false);
  const [state, setState] = useState<"open" | "busy" | "sent" | "failed">("open");

  const wrong = (f: SentenceField) => {
    const v = values[f.name].trim();
    if (!v) return !f.optional;
    return f.type === "email" ? !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : f.type === "number" ? !(Number(v) > 0) : false;
  };
  const missing = fields.filter(wrong);
  const names = missing.map((f) => f.label.toLowerCase());
  const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (missing.length) return form.current?.querySelector<HTMLElement>(`[name="${missing[0].name}"]`)?.focus();
    setState("busy");
    try {
      await onSubmit(values);
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  if (state === "sent")
    return (
      <motion.div role="status" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={cn("w-full max-w-3xl", className)}>
        {done(values)}
      </motion.div>
    );

  return (
    <form ref={form} noValidate onSubmit={send} className={cn("w-full max-w-3xl", className)}>
      <div className="text-pretty text-2xl font-medium leading-[1.9] tracking-tight sm:text-4xl sm:leading-[1.75]">
        {sentence.map((s, i) => {
          if (typeof s === "string") return s === "\n" ? <br key={i} /> : <span key={i}>{s} </span>;
          const v = values[s.name], bad = tried && wrong(s);
          const shown = !v ? s.hint : s.type === "date" ? longDate(v) : v;
          const common = {
            name: s.name,
            value: v,
            "aria-label": s.label,
            "aria-invalid": bad || undefined,
            "aria-describedby": bad ? `${id}-error` : undefined,
            onChange: (e: { target: { value: string } }) => setValues({ ...values, [s.name]: e.target.value }),
          };
          const box = "absolute inset-0 size-full min-w-0 cursor-pointer appearance-none bg-transparent outline-none";
          const typed = s.type !== "select" && s.type !== "date";
          return (
            <span key={s.name} className="whitespace-nowrap">
              <span className={cn("relative inline-block max-w-full rounded-t-md border-b-[3px] px-1.5 leading-[1.35] transition-colors focus-within:border-foreground focus-within:bg-accent", bad ? "border-red-500 bg-red-500/10" : v ? "border-[#3d63dd]" : "border-foreground/25")}>
                {/* This text gives the blank its width; a typed field lies exactly on top of it. */}
                <span aria-hidden="true" className={cn("inline-flex items-center gap-1 whitespace-pre", typed && "invisible", !v && "text-muted-foreground", v && !typed && "text-[#3d63dd] dark:text-[#9db4ff]")}>
                  {shown}
                  {s.type === "select" && <ChevronDown className="size-[0.7em]" />}
                </span>
                {s.type === "select" ? (
                  <select {...common} className={cn(box, "opacity-0")}>
                    <option value="" disabled>
                      {s.hint}
                    </option>
                    {s.options?.map((o) => (
                      <option key={o} className="text-base text-black">
                        {o}
                      </option>
                    ))}
                  </select>
                ) : s.type === "date" ? (
                  <input {...common} type="date" onClick={(e) => e.currentTarget.showPicker?.()} className={cn(box, "opacity-0")} />
                ) : (
                  <input {...common} type={s.type === "email" ? "email" : "text"} inputMode={s.type === "number" ? "numeric" : undefined} autoComplete={s.type === "email" ? "email" : s.name === "name" ? "name" : "off"} placeholder={s.hint} className={cn(box, "cursor-text px-1.5 text-[#3d63dd] placeholder:text-muted-foreground dark:text-[#9db4ff]")} />
                )}
              </span>
              {typeof sentence[i + 1] === "string" && /^[.,!?]/.test(sentence[i + 1] as string) ? "" : " "}
            </span>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="submit" disabled={state === "busy"} className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-7 font-semibold text-background transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60">
          {state === "busy" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {action}
        </button>
        <AnimatePresence>
          {(tried && missing.length > 0) || state === "failed" ? (
            <motion.p key="error" id={`${id}-error`} role="alert" initial={reduce ? false : { opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-red-600 dark:text-red-400">
              {missing.length ? `We still need ${list}.` : "That did not go through. Please send it again."}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </form>
  );
}
