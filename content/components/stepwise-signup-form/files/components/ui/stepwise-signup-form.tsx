"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SignupValues {
  name: string;
  email: string;
  company: string;
  role: string;
  teamSize: string;
  plan: "starter" | "pro" | "team";
}

export interface StepwiseSignupFormProps {
  onSubmit: (values: SignupValues) => Promise<void> | void;
  className?: string;
}

type Errors = Partial<Record<keyof SignupValues, string>>;

const STEPS = ["Account", "Company", "Plan"] as const;
const PLANS: { id: SignupValues["plan"]; name: string; price: string; note: string }[] = [
  { id: "starter", name: "Starter", price: "$0", note: "For trying things out" },
  { id: "pro", name: "Pro", price: "$12", note: "Per seat, per month" },
  { id: "team", name: "Team", price: "$29", note: "Per seat, with SSO" },
];

function validate(step: number, v: SignupValues): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (v.name.trim().length < 2) e.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Enter an email like name@company.com.";
  }
  if (step === 1) {
    if (!v.company.trim()) e.company = "Enter your company name.";
    if (!v.teamSize) e.teamSize = "Choose a team size.";
  }
  return e;
}

/**
 * A three-step signup form (account, company, plan) with a progress rail, validation that
 * checks each step before moving on, inline errors tied to their fields, and a loading state.
 */
export default function StepwiseSignupForm({ onSubmit, className }: StepwiseSignupFormProps) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [values, setValues] = useState<SignupValues>({ name: "", email: "", company: "", role: "", teamSize: "", plan: "pro" });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const reduce = useReducedMotion();
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);

  const set = <K extends keyof SignupValues>(k: K, val: SignupValues[K]) => {
    setValues((v) => ({ ...v, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("input, select, button[role=radio]")?.focus());
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(step, values);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    if (step < STEPS.length - 1) return go(step + 1);
    setState("sending");
    try {
      await onSubmit(values);
      setState("done");
    } catch {
      setState("error");
    }
  };

  const field = (k: keyof SignupValues, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="grid gap-1.5">
      <label htmlFor={`${id}-${k}`} className="text-sm font-medium">{label}</label>
      <input
        id={`${id}-${k}`}
        value={values[k]}
        onChange={(e) => set(k, e.target.value as never)}
        aria-invalid={Boolean(errors[k])}
        aria-describedby={errors[k] ? `${id}-${k}-err` : undefined}
        className={cn("h-10 rounded-lg border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", errors[k] ? "border-destructive" : "border-input")}
        {...props}
      />
      {errors[k] && <p id={`${id}-${k}-err`} className="text-xs text-destructive">{errors[k]}</p>}
    </div>
  );

  if (state === "done") {
    return (
      <div role="status" className={cn("grid w-full max-w-md justify-items-center gap-3 rounded-3xl border border-border bg-card p-10 text-center", className)}>
        <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-6" aria-hidden="true" /></span>
        <h2 className="text-lg font-semibold">Welcome aboard, {values.name.split(" ")[0]}</h2>
        <p className="text-sm text-muted-foreground">We sent a confirmation link to {values.email}.</p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={submit} aria-labelledby={`${id}-title`} className={cn("w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8", className)}>
      <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">Create your workspace</h2>
      <ol className="mt-5 flex items-center gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-2" aria-current={i === step ? "step" : undefined}>
            <span className={cn("grid size-6 flex-none place-items-center rounded-full text-xs font-semibold transition-colors", i < step ? "bg-primary text-primary-foreground" : i === step ? "border-2 border-foreground" : "border border-border text-muted-foreground")}>
              {i < step ? <Check className="size-3.5" aria-hidden="true" /> : i + 1}
            </span>
            <span className={cn("text-xs font-medium", i === step ? "text-foreground" : "text-muted-foreground", "max-sm:sr-only")}>{s}</span>
            {i < STEPS.length - 1 && <span className={cn("h-px flex-1", i < step ? "bg-foreground" : "bg-border")} />}
          </li>
        ))}
      </ol>

      <div ref={panel} className="relative mt-6 overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.fieldset
            key={step}
            custom={dir}
            initial={reduce ? false : { x: dir * 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduce ? undefined : { x: dir * -40, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="grid gap-4"
          >
            <legend className="sr-only">Step {step + 1} of {STEPS.length}: {STEPS[step]}</legend>
            {step === 0 && (
              <>
                {field("name", "Full name", { autoComplete: "name", placeholder: "Maya Lindqvist" })}
                {field("email", "Work email", { type: "email", autoComplete: "email", placeholder: "maya@northwind.co" })}
              </>
            )}
            {step === 1 && (
              <>
                {field("company", "Company", { autoComplete: "organization", placeholder: "Northwind" })}
                {field("role", "Your role (optional)", { autoComplete: "organization-title", placeholder: "Head of Design" })}
                <div className="grid gap-1.5">
                  <label htmlFor={`${id}-teamSize`} className="text-sm font-medium">Team size</label>
                  <select
                    id={`${id}-teamSize`}
                    value={values.teamSize}
                    onChange={(e) => set("teamSize", e.target.value)}
                    aria-invalid={Boolean(errors.teamSize)}
                    aria-describedby={errors.teamSize ? `${id}-teamSize-err` : undefined}
                    className={cn("h-10 rounded-lg border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", errors.teamSize ? "border-destructive" : "border-input")}
                  >
                    <option value="">Choose…</option>
                    <option>Just me</option>
                    <option>2–10</option>
                    <option>11–50</option>
                    <option>51–200</option>
                    <option>200+</option>
                  </select>
                  {errors.teamSize && <p id={`${id}-teamSize-err`} className="text-xs text-destructive">{errors.teamSize}</p>}
                </div>
              </>
            )}
            {step === 2 && (
              <div role="radiogroup" aria-label="Plan" className="grid gap-2">
                {PLANS.map((p) => {
                  const on = values.plan === p.id;
                  return (
                    <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => set("plan", p.id)} className={cn("flex items-center justify-between rounded-xl border p-4 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", on ? "border-foreground bg-muted/60" : "border-border hover:bg-muted/40")}>
                      <span>
                        <span className="block text-sm font-semibold">{p.name}</span>
                        <span className="block text-xs text-muted-foreground">{p.note}</span>
                      </span>
                      <span className="text-lg font-semibold tabular-nums">{p.price}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.fieldset>
        </AnimatePresence>
      </div>

      {state === "error" && <p role="alert" className="mt-4 text-sm text-destructive">We couldn&apos;t create your workspace. Try again in a moment.</p>}

      <div className="mt-6 flex items-center justify-between gap-3">
        {step > 0 ? (
          <button type="button" onClick={() => go(step - 1)} className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowLeft className="size-4" aria-hidden="true" /> Back
          </button>
        ) : <span />}
        <button type="submit" disabled={state === "sending"} className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card">
          {state === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {step < STEPS.length - 1 ? "Continue" : "Create workspace"}
        </button>
      </div>
    </form>
  );
}
