"use client";

import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface LetterValues {
  name: string;
  email: string;
  message: string;
}
export interface LetterFoldContactProps {
  title: string;
  text: string;
  details: { label: string; value: ReactNode }[];
  /** Reject to keep the letter open with a message. */
  onSend?: (values: LetterValues) => Promise<void> | void;
  thanks: { title: string; text: string };
  className?: string;
}

const PAPER = "bg-[#fffdf7] text-[#22221f]";
const FIELD = "w-full border-b border-[#22221f]/20 bg-transparent py-1.5 outline-none transition-colors placeholder:text-[#22221f]/45 focus:border-[#2347c5] aria-[invalid=true]:border-[#c8321f]";

/**
 * A contact form on a sheet of paper. When it is sent, the sheet folds in three, slips into an
 * envelope and is gone; if sending fails, the letter stays open with everything still on it.
 */
export default function LetterFoldContact({ title, text, details, onSend, thanks, className }: LetterFoldContactProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [values, setValues] = useState<LetterValues>({ name: "", email: "", message: "" });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // 0 open, 1 the bottom is folded, 2 the top too, 3 in the envelope, 4 shut, 5 gone
  const [step, setStep] = useState(0);

  const wrong: Partial<LetterValues> = {
    ...(values.name.trim() ? {} : { name: "Who is writing?" }),
    ...(/^\S+@\S+\.\S+$/.test(values.email) ? {} : { email: values.email ? "This address looks unfinished" : "We need it to write back" }),
    ...(values.message.trim().length > 9 ? {} : { message: "Tell us a little more" }),
  };

  useEffect(() => {
    if (step < 1 || step > 4) return;
    const timer = setTimeout(() => setStep(step + 1), [0, 420, 460, 720, 520][step]);
    return () => clearTimeout(timer);
  }, [step]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    setFailed(false);
    const first = Object.keys(wrong)[0];
    if (first) return document.getElementById(`${id}-${first}`)?.focus();
    setBusy(true);
    try {
      await onSend?.(values);
      setStep(reduce ? 5 : 1);
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };
  const again = () => {
    setValues({ ...values, message: "" });
    setTried(false);
    setStep(0);
  };

  const field = (key: keyof LetterValues) => ({
    id: `${id}-${key}`,
    value: values[key],
    onChange: (e: { target: { value: string } }) => setValues({ ...values, [key]: e.target.value }),
    "aria-invalid": tried && !!wrong[key],
    "aria-describedby": tried && wrong[key] ? `${id}-${key}-wrong` : undefined,
  });
  const problem = (key: keyof LetterValues) =>
    tried && wrong[key] ? (
      <p id={`${id}-${key}-wrong`} className="mt-1 text-sm text-[#b42a18]">
        {wrong[key]}
      </p>
    ) : null;
  const turn = { duration: 0.42, ease: [0.45, 0, 0.3, 1] as const };
  const back = <div aria-hidden="true" className="absolute inset-0 rotate-x-180 bg-[#f3efe4] [backface-visibility:hidden]" />;

  return (
    <section aria-labelledby={`${id}-title`} className={cn("grid w-full max-w-5xl gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16", className)}>
      <div>
        <h2 id={`${id}-title`} className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          {title}
        </h2>
        <p className="mt-4 max-w-md text-pretty text-lg text-muted-foreground">{text}</p>
        <dl className="mt-9 space-y-5">
          {details.map((d) => (
            <div key={d.label}>
              <dt className="text-sm text-muted-foreground">{d.label}</dt>
              <dd className="mt-0.5 font-medium">{d.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative">
        {step === 5 && (
          <motion.div role="status" initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} className="absolute inset-0 z-10 flex flex-col items-start justify-center">
            <p className="text-3xl font-semibold tracking-tight">{thanks.title}</p>
            <p className="mt-2 max-w-sm text-muted-foreground">{thanks.text}</p>
            <button type="button" onClick={again} className="mt-6 h-11 rounded-full border bg-background px-5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
              Write another one
            </button>
          </motion.div>
        )}
        <motion.div initial={false} animate={step === 5 ? { y: -420, x: 160, rotate: 9, opacity: 0 } : { y: 0, x: 0, rotate: 0, opacity: 1 }} transition={step === 5 ? { duration: reduce ? 0 : 0.6, ease: "easeIn" } : { duration: 0 }} inert={step > 0} className="relative">
          <motion.form noValidate onSubmit={send} initial={false} animate={{ y: step > 2 ? 26 : 0, scale: step > 2 ? 0.94 : 1 }} transition={{ duration: 0.55, ease: [0.5, 0, 0.2, 1] }} className="relative [perspective:1500px]">
            <motion.div initial={false} animate={{ rotateX: step > 1 ? -179 : 0 }} transition={step ? turn : { duration: 0 }} className={cn("relative z-[2] origin-bottom rounded-t-lg px-7 pb-4 pt-8 shadow-lg shadow-black/10 [transform-style:preserve-3d] sm:px-9", PAPER)}>
              <div className="grid gap-5 [backface-visibility:hidden] sm:grid-cols-2">
                <div>
                  <label htmlFor={`${id}-name`} className="text-sm font-medium">
                    Your name
                  </label>
                  <input {...field("name")} autoComplete="name" className={FIELD} />
                  {problem("name")}
                </div>
                <div>
                  <label htmlFor={`${id}-email`} className="text-sm font-medium">
                    Your email
                  </label>
                  <input {...field("email")} type="email" autoComplete="email" className={FIELD} />
                  {problem("email")}
                </div>
              </div>
              {back}
            </motion.div>
            <div className={cn("relative z-[1] px-7 py-3 shadow-lg shadow-black/10 sm:px-9", PAPER)}>
              <label htmlFor={`${id}-message`} className="text-sm font-medium">
                Your letter
              </label>
              <textarea {...field("message")} rows={6} placeholder="Dear all," className="block w-full resize-none bg-[linear-gradient(transparent_31px,rgb(34_34_31/0.14)_31px)] bg-[length:100%_32px] bg-local leading-8 outline-none placeholder:text-[#22221f]/45 focus:bg-[linear-gradient(transparent_31px,rgb(35_71_197/0.45)_31px)] aria-[invalid=true]:bg-[linear-gradient(transparent_31px,rgb(200_50_31/0.5)_31px)]" />
              {problem("message")}
            </div>
            <motion.div initial={false} animate={{ rotateX: step > 0 ? 179 : 0 }} transition={step ? turn : { duration: 0 }} className={cn("relative z-[2] origin-top rounded-b-lg px-7 pb-8 pt-4 shadow-lg shadow-black/10 [transform-style:preserve-3d] sm:px-9", PAPER)}>
              <div className="flex flex-wrap items-center justify-between gap-3 [backface-visibility:hidden]">
                <p role="alert" className="text-sm text-[#b42a18]">
                  {failed && "It did not go out. Your letter is still here, please try again."}
                </p>
                <button type="submit" disabled={busy} className="h-12 rounded-full bg-[#2347c5] px-6 font-semibold text-white outline-none transition-colors hover:bg-[#1c3aa6] focus-visible:ring-4 focus-visible:ring-[#2347c5]/35 disabled:opacity-60">
                  {busy ? "Sending" : "Send the letter"}
                </button>
              </div>
              {back}
            </motion.div>
          </motion.form>

          {step > 1 && (
            <motion.div aria-hidden="true" initial={{ opacity: 0, y: 190 }} animate={{ opacity: 1, y: step > 2 ? 0 : 150 }} transition={{ duration: 0.55, ease: [0.3, 0, 0.2, 1] }} className="absolute inset-x-0 top-[96px] z-[5] h-[262px] drop-shadow-2xl [perspective:1200px]">
              <svg viewBox="0 0 400 220" preserveAspectRatio="none" className="absolute inset-0 size-full">
                <path d="M0 0 200 128 400 0V214q0 6-6 6H6q-6 0-6-6Z" fill="#d9b98a" />
                <path d="M0 218 168 106M400 218 232 106" stroke="#b9955f" strokeWidth="1.5" fill="none" />
              </svg>
              <motion.svg viewBox="0 0 400 220" preserveAspectRatio="none" initial={{ rotateX: 180, opacity: 0 }} animate={step > 3 ? { rotateX: 0, opacity: 1 } : { rotateX: 180, opacity: 0 }} transition={{ duration: 0.36, opacity: { duration: 0.05 } }} className="absolute inset-0 size-full origin-top">
                <path d="M0 0H400L212 138q-12 9-24 0Z" fill="#c9a673" />
                <circle cx="200" cy="124" r="15" fill="#b8382a" />
              </motion.svg>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
