"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface MailingLabelNewsletterProps {
  title: string;
  text: string;
  /** The cover of the next issue, drawn or a picture. It is cut to 4 by 5. */
  cover: ReactNode;
  /** Printed on the label under the address. */
  issue: string;
  /** In the postmark: place and date. */
  postmark: [string, string];
  action?: string;
  thanks: string;
  onSubscribe?: (email: string) => Promise<void> | void;
  className?: string;
}

/**
 * A sign-up that writes your address on the next issue while you type. Subscribing presses the
 * label down and stamps it, so it is plain what will happen: this copy is now yours.
 */
export default function MailingLabelNewsletter({ title, text, cover, issue, postmark, action = "Send me this one", thanks, onSubscribe, className }: MailingLabelNewsletterProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "failed">("idle");
  const [tried, setTried] = useState(false);
  const good = /^\S+@\S+\.\S+$/.test(email);
  const done = state === "done";
  const [who, where] = [email.split("@")[0], email.includes("@") ? `@${email.split("@")[1]}` : ""];
  const wrong = tried && !good ? (email ? "This address looks unfinished." : "We need an address for the label.") : state === "failed" ? "The post office did not answer. Please try again." : "";

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (!good || state === "busy") return document.getElementById(`${id}-email`)?.focus();
    setState("busy");
    try {
      await onSubscribe?.(email);
      setState("done");
    } catch {
      setState("failed");
    }
  };

  return (
    <section aria-labelledby={`${id}-title`} className={cn("grid w-full max-w-5xl items-center gap-12 md:grid-cols-[1.15fr_1fr] md:gap-16", className)}>
      <div>
        <h2 id={`${id}-title`} className="text-balance text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">
          {title}
        </h2>
        <p className="mt-5 max-w-md text-pretty text-lg text-muted-foreground">{text}</p>
        <div className="mt-8 min-h-28 max-w-md">
          <AnimatePresence mode="wait" initial={false}>
            {done ? (
              <motion.p key="thanks" role="status" initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.5 }} className="text-xl font-medium text-balance">
                {thanks}
              </motion.p>
            ) : (
              <motion.form key="form" noValidate onSubmit={send} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                <label htmlFor={`${id}-email`} className="text-sm font-medium">
                  Email
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    id={`${id}-email`}
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => (setEmail(e.target.value.trim()), setState("idle"))}
                    aria-invalid={!!wrong}
                    aria-describedby={wrong ? `${id}-wrong` : undefined}
                    className="h-13 w-full min-w-0 shrink-0 rounded-2xl sm:w-auto sm:flex-1 sm:shrink border bg-background px-4 text-base outline-none transition-shadow focus-visible:border-foreground focus-visible:ring-4 focus-visible:ring-ring/25 aria-[invalid=true]:border-destructive"
                  />
                  <button type="submit" disabled={state === "busy"} className="h-13 rounded-2xl bg-foreground px-6 font-semibold text-background outline-none transition-opacity hover:opacity-85 focus-visible:ring-4 focus-visible:ring-ring/40 disabled:opacity-60">
                    {state === "busy" ? "Stamping" : action}
                  </button>
                </div>
                <p id={`${id}-wrong`} role="alert" className="mt-2 min-h-5 text-sm text-destructive">
                  {wrong}
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div aria-hidden="true" className="relative mx-auto w-full max-w-[340px]">
        <div className="absolute inset-0 translate-x-3 translate-y-2 rotate-[3deg] rounded-[6px] bg-[#e4e1da] shadow-lg shadow-black/15 dark:bg-[#55534e]" />
        <motion.div initial={false} animate={done && !reduce ? { rotate: [-2, -2, -3.4, -1.4], y: [0, 0, 5, 0] } : { rotate: -2, y: 0 }} transition={{ duration: 0.55, times: [0, 0.35, 0.5, 1], delay: 0.1 }} className="relative aspect-[4/5] rounded-[6px] shadow-2xl shadow-black/30">
          <div className="absolute inset-0 overflow-hidden rounded-[6px] [&>svg]:size-full">{cover}</div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-5 rounded-l-[6px] bg-gradient-to-r from-black/25 via-white/15 to-transparent" />
          <motion.div initial={false} animate={done || reduce ? { rotate: 0, y: 0 } : { rotate: -3, y: -4 }} transition={{ type: "spring", stiffness: 500, damping: 20 }} style={{ boxShadow: done ? "0 1px 1px rgb(0 0 0 / 0.25)" : "0 10px 14px -4px rgb(0 0 0 / 0.38)" }} className="absolute bottom-[7%] left-[8%] w-[74%] origin-bottom-left rounded-[3px] bg-white px-4 pb-3 pt-3.5 text-[#1b1b1f] transition-shadow">
            <p className="min-h-6 break-all text-[15px] sm:text-[17px] font-semibold leading-tight">
              {who || <span className="text-[#1b1b1f]/30">your name</span>}
              <span className="font-normal text-[#1b1b1f]/60">{where || (who ? "" : <span className="text-[#1b1b1f]/30">@example.com</span>)}</span>
              {!done && email && <motion.span animate={{ opacity: [1, 1, 0, 0] }} transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }} className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-[#1b1b1f]" />}
            </p>
            <p className="mt-1 text-xs text-[#1b1b1f]/65">{issue}</p>
            <div className="mt-2.5 h-5 w-[54%] bg-[repeating-linear-gradient(90deg,#1b1b1f_0_2px,transparent_2px_3px,#1b1b1f_3px_4px,transparent_4px_7px,#1b1b1f_7px_10px,transparent_10px_12px)]" />
          </motion.div>
          <AnimatePresence>
            {done && (
              <motion.svg viewBox="0 0 170 100" initial={{ scale: reduce ? 1 : 2, opacity: 0, rotate: -16 }} animate={{ scale: 1, opacity: 0.88, rotate: -16 }} transition={{ delay: reduce ? 0 : 0.18, duration: reduce ? 0 : 0.2, ease: "easeIn" }} className="absolute bottom-[5%] right-[-6%] w-[54%] text-[#ef3f2c]">
                <g fill="none" stroke="currentColor" strokeWidth="3">
                  <circle cx="50" cy="50" r="44" />
                  <circle cx="50" cy="50" r="30" strokeWidth="1.6" />
                  <path d="M98 30q9-7 18 0t18 0 18 0 14-3M100 44q9-7 18 0t18 0 18 0 12-3M100 58q9-7 18 0t18 0 18 0 12-3M98 72q9-7 18 0t18 0 18 0 14-3" />
                </g>
                <text x="50" y="47" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
                  {postmark[0]}
                </text>
                <text x="50" y="62" textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor">
                  {postmark[1]}
                </text>
              </motion.svg>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
