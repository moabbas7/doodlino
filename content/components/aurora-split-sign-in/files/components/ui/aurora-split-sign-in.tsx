"use client";

import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, Check, Eye, EyeOff, Fingerprint, KeyRound, Loader2, Lock, Mail, Sparkles, type LucideIcon } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

export interface SignInValues {
  email: string;
  password: string;
  remember: boolean;
}

export interface SignInProvider {
  id: string;
  label: string;
  icon: LucideIcon;
}

export interface AuroraSplitSignInProps {
  brand?: string;
  heading?: string;
  subheading?: string;
  quote?: string;
  quoteAuthor?: string;
  quoteRole?: string;
  quoteAvatar?: string;
  providers?: SignInProvider[];
  /** Called with valid values. Throw (or reject) to show an error message. */
  onSubmit?: (values: SignInValues) => Promise<void> | void;
  onProvider?: (id: string) => void;
  onForgotPassword?: () => void;
  onSignUp?: () => void;
  className?: string;
}

const DEFAULT_PROVIDERS: SignInProvider[] = [
  { id: "passkey", label: "Passkey", icon: Fingerprint },
  { id: "sso", label: "SSO", icon: KeyRound },
  { id: "magic", label: "Magic link", icon: Sparkles },
];

type Errors = Partial<Record<"email" | "password", string>>;

function validate(v: SignInValues): Errors {
  const e: Errors = {};
  if (!v.email.trim()) e.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "That email doesn't look right.";
  if (!v.password) e.password = "Enter your password.";
  else if (v.password.length < 8) e.password = "Passwords are at least 8 characters.";
  return e;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const BLOBS = [
  { c: "#7c3aed", x: ["-10%", "20%", "-10%"], y: ["-10%", "15%", "-10%"], d: 18, s: "60%" },
  { c: "#06b6d4", x: ["50%", "20%", "50%"], y: ["40%", "10%", "40%"], d: 22, s: "55%" },
  { c: "#f43f5e", x: ["10%", "45%", "10%"], y: ["60%", "35%", "60%"], d: 26, s: "50%" },
];

export default function AuroraSplitSignIn({
  brand = "Lumen",
  heading = "Welcome back",
  subheading = "Sign in to pick up where your team left off.",
  quote = "We moved our whole planning process into Lumen in a week. Standups are shorter and nobody asks where the latest doc is anymore.",
  quoteAuthor = "Priya Raman",
  quoteRole = "Head of Product, Fieldnote",
  quoteAvatar = "https://i.pravatar.cc/96?img=47",
  providers = DEFAULT_PROVIDERS,
  onSubmit = async () => {
    await wait(1400);
  },
  onProvider,
  onForgotPassword,
  onSignUp,
  className,
}: AuroraSplitSignInProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const shake = useAnimationControls();
  const [values, setValues] = useState<SignInValues>({ email: "", password: "", remember: true });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [formError, setFormError] = useState<string | null>(null);

  const set = <K extends keyof SignInValues>(k: K, v: SignInValues[K]) => {
    const next = { ...values, [k]: v };
    setValues(next);
    setFormError(null);
    if (touched[k]) setErrors(validate(next));
  };

  const blur = (k: "email" | "password") => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(values));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    const errs = validate(values);
    setErrors(errs);
    setTouched({ email: true, password: true });
    if (Object.keys(errs).length) {
      if (!reduce) void shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } });
      const first = errs.email ? `${id}-email` : `${id}-password`;
      document.getElementById(first)?.focus();
      return;
    }
    setStatus("loading");
    setFormError(null);
    try {
      await onSubmit({ ...values, email: values.email.trim() });
      setStatus("success");
    } catch (err) {
      setStatus("idle");
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      if (!reduce) void shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } });
    }
  };

  const container = { hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.07, delayChildren: reduce ? 0 : 0.1 } } };
  const item = reduce
    ? { hidden: { opacity: 1 }, show: { opacity: 1 } }
    : { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } } };

  const field =
    "peer h-11 w-full rounded-xl border bg-background pr-3 pl-10 text-sm text-foreground shadow-sm transition outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/25";

  return (
    <div className={cn("grid min-h-screen w-full bg-background text-foreground lg:grid-cols-2", className)}>
      {/* Art panel */}
      <aside className="relative hidden overflow-hidden bg-[#0b0b14] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute inset-0">
          {BLOBS.map((b, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full opacity-60 blur-3xl"
              style={{ background: b.c, width: b.s, height: b.s, left: b.x[0], top: b.y[0] }}
              animate={reduce ? undefined : { left: b.x, top: b.y }}
              transition={{ duration: b.d, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.12)_1px,transparent_0)] [background-size:22px_22px]" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b14] via-[#0b0b14]/30 to-transparent" />
        </div>

        <motion.div
          className="relative flex items-center gap-2 text-lg font-semibold tracking-tight"
          initial={reduce ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="grid size-8 place-items-center rounded-lg bg-white text-[#0b0b14]">
            <Sparkles className="size-4" />
          </span>
          {brand}
        </motion.div>

        <motion.figure
          className="relative max-w-md"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <blockquote className="text-2xl leading-snug font-medium text-balance">&ldquo;{quote}&rdquo;</blockquote>
          <figcaption className="mt-6 flex items-center gap-3">
            <img src={quoteAvatar} alt="" width={40} height={40} className="size-10 rounded-full ring-2 ring-white/20" />
            <div>
              <p className="text-sm font-medium">{quoteAuthor}</p>
              <p className="text-sm text-white/60">{quoteRole}</p>
            </div>
          </figcaption>
        </motion.figure>
      </aside>

      {/* Form */}
      <main className="flex items-center justify-center px-5 py-12 sm:px-10">
        <motion.div className="w-full max-w-sm" variants={container} initial="hidden" animate="show">
          <motion.div variants={item} className="mb-8 flex items-center gap-2 text-base font-semibold lg:hidden">
            <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="size-3.5" />
            </span>
            {brand}
          </motion.div>
          <motion.h1 variants={item} className="text-3xl font-semibold tracking-tight">
            {heading}
          </motion.h1>
          <motion.p variants={item} className="mt-2 text-sm text-muted-foreground">
            {subheading}
          </motion.p>

          <motion.div variants={item} className="mt-8 grid grid-cols-3 gap-2">
            {providers.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onProvider?.(p.id)}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card text-xs font-medium text-card-foreground shadow-sm transition hover:-translate-y-0.5 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:hover:translate-y-0 sm:text-sm"
              >
                <p.icon className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{p.label}</span>
              </button>
            ))}
          </motion.div>

          <motion.div variants={item} className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or continue with email
            <span className="h-px flex-1 bg-border" />
          </motion.div>

          <motion.form animate={shake} onSubmit={submit} noValidate className="space-y-4" aria-describedby={formError ? `${id}-form-error` : undefined}>
            <motion.div variants={item}>
              <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-medium">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <input
                  id={`${id}-email`}
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={values.email}
                  onChange={(e) => set("email", e.target.value)}
                  onBlur={() => blur("email")}
                  aria-invalid={!!(touched.email && errors.email)}
                  aria-describedby={touched.email && errors.email ? `${id}-email-error` : undefined}
                  className={cn(field, touched.email && errors.email ? "border-destructive" : "border-input")}
                />
              </div>
              <FieldError id={`${id}-email-error`} message={touched.email ? errors.email : undefined} />
            </motion.div>

            <motion.div variants={item}>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor={`${id}-password`} className="text-sm font-medium">
                  Password
                </label>
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="rounded text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <input
                  id={`${id}-password`}
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="At least 8 characters"
                  value={values.password}
                  onChange={(e) => set("password", e.target.value)}
                  onBlur={() => blur("password")}
                  aria-invalid={!!(touched.password && errors.password)}
                  aria-describedby={touched.password && errors.password ? `${id}-password-error` : undefined}
                  className={cn(field, "pr-11", touched.password && errors.password ? "border-destructive" : "border-input")}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  aria-pressed={show}
                  className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={show ? "off" : "on"}
                      initial={reduce ? false : { opacity: 0, rotate: -30, scale: 0.8 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={reduce ? undefined : { opacity: 0, rotate: 30, scale: 0.8 }}
                      transition={{ duration: 0.15 }}
                    >
                      {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>
              <FieldError id={`${id}-password-error`} message={touched.password ? errors.password : undefined} />
            </motion.div>

            <motion.label variants={item} className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground select-none">
              <input
                type="checkbox"
                checked={values.remember}
                onChange={(e) => set("remember", e.target.checked)}
                className="size-4 rounded border-input accent-[var(--primary)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              />
              Keep me signed in for 30 days
            </motion.label>

            <AnimatePresence>
              {formError && (
                <motion.p
                  id={`${id}-form-error`}
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-start gap-2 overflow-hidden rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {formError}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.div variants={item}>
              <motion.button
                type="submit"
                disabled={status !== "idle"}
                whileTap={reduce || status !== "idle" ? undefined : { scale: 0.98 }}
                className={cn(
                  "group relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl text-sm font-medium shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:cursor-default",
                  status === "success" ? "bg-emerald-600 text-white" : "bg-primary text-primary-foreground hover:bg-primary/90",
                )}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {status === "loading" ? (
                    <motion.span key="l" className="flex items-center gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                      <Loader2 className="size-4 animate-spin" aria-hidden /> Signing in…
                    </motion.span>
                  ) : status === "success" ? (
                    <motion.span key="s" className="flex items-center gap-2" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
                      <Check className="size-4" aria-hidden /> Signed in
                    </motion.span>
                  ) : (
                    <motion.span key="i" className="flex items-center gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                      Sign in
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
              <span className="sr-only" aria-live="polite">
                {status === "loading" ? "Signing in" : status === "success" ? "Signed in" : ""}
              </span>
            </motion.div>
          </motion.form>

          <motion.p variants={item} className="mt-8 text-center text-sm text-muted-foreground">
            New to {brand}?{" "}
            <button
              type="button"
              onClick={onSignUp}
              className="rounded font-medium text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Create an account
            </button>
          </motion.p>
        </motion.div>
      </main>
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.p
          id={id}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden pt-1.5 text-xs text-destructive"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
