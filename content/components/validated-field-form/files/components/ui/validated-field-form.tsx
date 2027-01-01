"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import {
  createContext,
  useContext,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Field primitives                                                    */
/* ------------------------------------------------------------------ */

interface FieldCtx {
  id: string;
  descriptionId: string;
  errorId: string;
  error?: string;
  required?: boolean;
}

const FieldContext = createContext<FieldCtx | null>(null);

function useField() {
  const ctx = useContext(FieldContext);
  if (!ctx) throw new Error("Field parts must be used inside <Field>.");
  return ctx;
}

export interface FieldProps extends ComponentProps<"div"> {
  /** Error text; when set the control is marked invalid and the message is announced. */
  error?: string;
  required?: boolean;
}

/** Wraps a label, control, description and error so they are wired together with ids and ARIA. */
export function Field({ error, required, className, children, ...props }: FieldProps) {
  const id = useId();
  return (
    <FieldContext.Provider value={{ id, descriptionId: `${id}-desc`, errorId: `${id}-err`, error, required }}>
      <div className={cn("grid gap-1.5", className)} {...props}>
        {children}
      </div>
    </FieldContext.Provider>
  );
}

export function FieldLabel({ className, children, ...props }: ComponentProps<"label">) {
  const { id, required } = useField();
  return (
    <label htmlFor={id} className={cn("text-sm font-medium text-foreground", className)} {...props}>
      {children}
      {required && (
        <span className="ml-0.5 text-destructive" aria-hidden>
          *
        </span>
      )}
    </label>
  );
}

export function FieldDescription({ className, ...props }: ComponentProps<"p">) {
  const { descriptionId } = useField();
  return <p id={descriptionId} className={cn("text-xs text-muted-foreground", className)} {...props} />;
}

export function FieldError({ className }: { className?: string }) {
  const { error, errorId } = useField();
  const reduce = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {error && (
        <motion.p
          id={errorId}
          role="alert"
          initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0, y: -4 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, height: "auto", y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
          transition={{ duration: 0.18 }}
          className={cn("flex items-center gap-1.5 overflow-hidden text-xs font-medium text-destructive", className)}
        >
          <AlertCircle className="size-3.5 shrink-0" aria-hidden />
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

const controlClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-xs outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:ring-destructive/30";

export interface FieldInputProps extends ComponentProps<"input"> {
  /** Static text shown inside the input on the left, e.g. a URL prefix. */
  prefix?: string;
  /** Has a <FieldDescription> sibling to link via aria-describedby. */
  described?: boolean;
}

export function FieldInput({ className, prefix, described = true, ...props }: FieldInputProps) {
  const { id, descriptionId, errorId, error, required } = useField();
  const describedBy = [described ? descriptionId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
  const input = (
    <input
      id={id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy}
      aria-required={required || undefined}
      className={cn(controlClass, prefix && "rounded-l-none", className)}
      {...props}
    />
  );
  if (!prefix) return input;
  return (
    <div className="flex">
      <span className="inline-flex h-10 shrink-0 items-center rounded-l-lg border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
        {prefix}
      </span>
      {input}
    </div>
  );
}

export interface FieldsetProps extends ComponentProps<"fieldset"> {
  legend: ReactNode;
  description?: ReactNode;
}

/** Groups related controls under a legend, e.g. a set of radio cards. */
export function Fieldset({ legend, description, className, children, ...props }: FieldsetProps) {
  return (
    <fieldset className={cn("grid min-w-0 gap-2", className)} {...props}>
      <legend className="mb-1 text-sm font-medium text-foreground">{legend}</legend>
      {description && <p className="-mt-1 mb-1 text-xs text-muted-foreground">{description}</p>}
      {children}
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* Ready-made form built from the primitives                           */
/* ------------------------------------------------------------------ */

export interface SignupValues {
  name: string;
  email: string;
  workspace: string;
  teamSize: string;
  terms: boolean;
}

type Errors = Partial<Record<keyof SignupValues, string>>;

export interface ValidatedFieldFormProps {
  title?: string;
  description?: string;
  submitLabel?: string;
  /** Domain shown before the workspace name. */
  domainPrefix?: string;
  teamSizes?: string[];
  /** Called with valid values. Return a promise to show the loading state while it runs. */
  onSubmit?: (values: SignupValues) => void | Promise<void>;
  className?: string;
}

function validate(v: SignupValues): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Enter a valid work email, like ana@company.com.";
  else if (/@(gmail|yahoo|hotmail|outlook)\./i.test(v.email)) e.email = "Please use your work email, not a personal one.";
  if (!/^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/.test(v.workspace)) e.workspace = "3 to 32 lowercase letters, numbers or dashes.";
  if (!v.teamSize) e.teamSize = "Pick your team size.";
  if (!v.terms) e.terms = "You need to accept the terms to continue.";
  return e;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const ORDER: (keyof SignupValues)[] = ["name", "email", "workspace", "teamSize", "terms"];

/** A sign-up form built from accessible field primitives, with inline validation, animated errors and a loading submit. */
export default function ValidatedFieldForm({
  title = "Create your workspace",
  description = "Free for 14 days. No credit card required.",
  submitLabel = "Create workspace",
  domainPrefix = "app.example.com/",
  teamSizes = ["Just me", "2–10", "11–50", "51+"],
  onSubmit = () => wait(1200),
  className,
}: ValidatedFieldFormProps) {
  const [values, setValues] = useState<SignupValues>({ name: "", email: "", workspace: "", teamSize: "", terms: false });
  const [touched, setTouched] = useState<Partial<Record<keyof SignupValues, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const radioName = useId();

  const errors = validate(values);
  const show = (k: keyof SignupValues) => (submitted || touched[k] ? errors[k] : undefined);
  const set = <K extends keyof SignupValues>(k: K, v: SignupValues[K]) => setValues((cur) => ({ ...cur, [k]: v }));
  const blur = (k: keyof SignupValues) => setTouched((t) => ({ ...t, [k]: true }));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    const first = ORDER.find((k) => errors[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    setStatus("loading");
    try {
      await onSubmit({ ...values, name: values.name.trim(), email: values.email.trim() });
      setStatus("done");
    } catch {
      setStatus("idle");
    }
  };

  const loading = status === "loading";

  return (
    <div className={cn("mx-auto w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-sm sm:p-8", className)}>
      {status === "done" ? (
        <div className="flex flex-col items-center py-8 text-center" role="status">
          <CheckCircle2 className="size-12 text-primary" aria-hidden />
          <h2 className="mt-4 text-xl font-semibold tracking-tight">Workspace created</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We sent a confirmation link to <span className="font-medium text-foreground">{values.email}</span>. Your workspace lives at{" "}
            <span className="font-medium text-foreground">
              {domainPrefix}
              {values.workspace}
            </span>
            .
          </p>
          <button
            type="button"
            onClick={() => {
              setValues({ name: "", email: "", workspace: "", teamSize: "", terms: false });
              setTouched({});
              setSubmitted(false);
              setStatus("idle");
            }}
            className="mt-6 h-10 rounded-lg border px-4 text-sm font-medium outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            Start over
          </button>
        </div>
      ) : (
        <>
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>

          <form ref={formRef} noValidate onSubmit={handleSubmit} className="mt-6 grid gap-5" aria-busy={loading}>
            <Field error={show("name")} required>
              <FieldLabel>Full name</FieldLabel>
              <FieldInput
                data-field="name"
                described={false}
                autoComplete="name"
                placeholder="Ana Lindqvist"
                value={values.name}
                disabled={loading}
                onChange={(e) => set("name", e.target.value)}
                onBlur={() => blur("name")}
              />
              <FieldError />
            </Field>

            <Field error={show("email")} required>
              <FieldLabel>Work email</FieldLabel>
              <FieldInput
                data-field="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="ana@company.com"
                value={values.email}
                disabled={loading}
                onChange={(e) => set("email", e.target.value)}
                onBlur={() => blur("email")}
              />
              <FieldDescription>We will send a confirmation link here.</FieldDescription>
              <FieldError />
            </Field>

            <Field error={show("workspace")} required>
              <FieldLabel>Workspace URL</FieldLabel>
              <FieldInput
                data-field="workspace"
                prefix={domainPrefix}
                autoComplete="off"
                spellCheck={false}
                placeholder="acme"
                value={values.workspace}
                disabled={loading}
                onChange={(e) => set("workspace", e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                onBlur={() => blur("workspace")}
              />
              <FieldDescription>Lowercase letters, numbers and dashes.</FieldDescription>
              <FieldError />
            </Field>

            <Field error={show("teamSize")}>
              <Fieldset legend="Team size" disabled={loading}>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {teamSizes.map((size, i) => {
                    const checked = values.teamSize === size;
                    return (
                      <label
                        key={size}
                        className={cn(
                          "relative flex h-10 cursor-pointer items-center justify-center rounded-lg border text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                          checked ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-muted",
                          show("teamSize") && !checked && "border-destructive/60",
                        )}
                      >
                        <input
                          type="radio"
                          name={radioName}
                          value={size}
                          checked={checked}
                          data-field={i === 0 ? "teamSize" : undefined}
                          onChange={() => {
                            set("teamSize", size);
                            blur("teamSize");
                          }}
                          className="sr-only"
                        />
                        {size}
                      </label>
                    );
                  })}
                </div>
              </Fieldset>
              <FieldError />
            </Field>

            <Field error={show("terms")}>
              <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  data-field="terms"
                  checked={values.terms}
                  disabled={loading}
                  aria-invalid={show("terms") ? true : undefined}
                  onChange={(e) => {
                    set("terms", e.target.checked);
                    blur("terms");
                  }}
                  className="mt-0.5 size-4 shrink-0 rounded border-input accent-primary outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
                <span>
                  I agree to the{" "}
                  <a href="#terms" className="font-medium text-foreground underline underline-offset-4">
                    Terms
                  </a>{" "}
                  and{" "}
                  <a href="#privacy" className="font-medium text-foreground underline underline-offset-4">
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>
              <FieldError />
            </Field>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-wait disabled:opacity-80"
            >
              {loading && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />}
              {loading ? "Creating workspace…" : submitLabel}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
