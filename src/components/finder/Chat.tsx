"use client";
import { useId, useState } from "react";
import { ArrowUp } from "lucide-react";
import type { Answer, Option } from "@/lib/finder";
import { ResultCard } from "./ResultCard";
import type { Message } from "./useFinder";

// Same wording as GREETING and CHIPS in src/lib/finder/engine.ts. Repeated here so the search code only downloads when the chat is used.
export const GREETING = "Hi, I'm Doodlino. What are you making?";
export const EXAMPLES = ["Black and white website", "Show my prices", "A nice contact form", "Dashboard with charts"];
const NEXT_STEPS = ["Darker", "Simpler", "More like the 2nd one", "Something else"];

/** The text box and its send button. Enter sends. */
export function AskBox({ onSend, onWarm, inputRef, tone = "panel" }: { onSend: (text: string) => void; onWarm: () => void; inputRef: React.RefObject<HTMLInputElement | null>; tone?: "panel" | "page" }) {
  const [value, setValue] = useState("");
  const id = useId();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    onSend(value);
    setValue("");
  };
  return (
    <form onSubmit={submit} className={`flex items-center gap-2 rounded-full p-1.5 pl-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${tone === "page" ? "bg-bg shadow-raised" : "bg-panel"}`}>
      <label htmlFor={id} className="sr-only">Tell Doodlino what you are making</label>
      <input
        id={id} ref={inputRef} type="text" value={value} onChange={(e) => setValue(e.target.value)} onFocus={onWarm}
        placeholder="A dark pricing page, a playful sign in..." autoComplete="off" autoCapitalize="sentences" enterKeyHint="send" maxLength={300}
        className="h-10 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-soft"
      />
      <button type="submit" aria-label="Send" disabled={!value.trim()} className="btn btn-main size-10 shrink-0 p-0 disabled:opacity-40">
        <ArrowUp className="size-5" aria-hidden />
      </button>
    </form>
  );
}

/** A row of buttons that each send a ready-made request. */
export function Picks({ label, options, onPick, className = "" }: { label: string; options: Option[]; onPick: (text: string) => void; className?: string }) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-2 ${className}`}>
      {options.map((o) => (
        <button key={o.label} type="button" onClick={() => onPick(o.send)} className="chip max-w-full whitespace-normal py-1.5 text-left text-[0.875rem] leading-tight transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--panel)_88%,var(--ink))] motion-reduce:transition-none" style={{ height: "auto", minHeight: "2.25rem" }}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
export const examples = (): Option[] => EXAMPLES.map((e) => ({ label: e, send: e }));

/** What Doodlino answers: one sentence, then the cards (grouped for a whole website), then a question with buttons when nothing fits well. */
export function AnswerView({ answer, text, onPick, onOpen, latest, columns, chipTone = "" }: { answer?: Answer; text: string; onPick: (text: string) => void; onOpen?: () => void; latest: boolean; columns: string; chipTone?: string }) {
  const groups = answer?.groups || [];
  let number = 0;
  return (
    <div className="min-w-0">
      <p className="text-[0.9688rem] font-medium leading-snug text-ink">{text}</p>
      {groups.length > 0 && (
        <div className={`mt-3.5 ${groups.length > 1 ? `grid gap-x-5 gap-y-6 ${columns}` : ""}`}>
          {groups.map((g) => (
            <section key={g.id} aria-label={g.label || "Matches"} className="min-w-0">
              {g.label && <h3 className="mb-2 text-[0.75rem] font-bold uppercase tracking-[0.08em] text-soft">{g.label}</h3>}
              <div className={groups.length > 1 ? "grid gap-6" : `grid gap-x-5 gap-y-6 ${columns}`}>
                {g.cards.map((c) => <ResultCard key={c.slug} card={c} number={++number} onOpen={onOpen} />)}
              </div>
            </section>
          ))}
        </div>
      )}
      {answer?.question && latest && (
        <div className="mt-4">
          <p className="mb-2 text-[0.9375rem] font-medium text-ink">{answer.question.text}</p>
          <Picks label={answer.question.text} options={answer.question.options} onPick={onPick} className={chipTone} />
        </div>
      )}
      {answer?.kind === "results" && latest && (
        <Picks label="Change these results" options={NEXT_STEPS.filter((s) => number >= 2 || !s.includes("2nd")).map((s) => ({ label: s, send: s }))} onPick={onPick} className={`mt-4 ${chipTone}`} />
      )}
    </div>
  );
}

export function YouSaid({ text }: { text: string }) {
  return (
    <p className="ml-auto w-fit max-w-[85%] break-words rounded-[18px] rounded-br-md bg-ink px-3.5 py-2 text-[0.9375rem] leading-snug text-bg">
      <span className="sr-only">You said: </span>{text}
    </p>
  );
}

export function Thinking() {
  return (
    <p aria-hidden className="flex items-center gap-1 text-soft">
      {[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full bg-current [animation:finder-dot_900ms_ease-in-out_infinite] motion-reduce:[animation:none]" style={{ animationDelay: `${i * 120}ms` }} />)}
    </p>
  );
}

export const FINDER_CSS = `@keyframes finder-dot{0%,100%{opacity:.3}50%{opacity:1}}@keyframes finder-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes finder-pop{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:none}}`;
export const lastAnswerId = (messages: Message[]) => { for (let i = messages.length - 1; i >= 0; i--) if (messages[i].from === "doodlino") return messages[i].id; return -1; };
