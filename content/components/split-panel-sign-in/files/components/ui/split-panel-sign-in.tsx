"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, Sparkles } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

export interface SignInValues {
  email: string;
  password: string;
  remember: boolean;
}

export interface SocialProvider {
  id: string;
  label: string;
  /** One or two characters drawn as the provider mark. */
  mark: string;
}

export interface SplitPanelSignInProps {
  brand?: string;
  heading?: string;
  subheading?: string;
  /** Called with valid values. Throw or reject to show an error message. */
  onSubmit?: (values: SignInValues) => void | Promise<void>;
  onSocial?: (providerId: string) => void | Promise<void>;
  onForgotPassword?: () => void;
  onSignUp?: () => void;
  providers?: SocialProvider[];
  /** External error message, e.g. from your auth service. */
  error?: string;
  /** Forces the loading state from outside. */
  loading?: boolean;
  /** Minimum password length checked before submit. */
  minPasswordLength?: number;
  quote?: { text: string; name: string; role: string; avatar: string };
  image?: string;
  className?: string;
}

const DEFAULT_PROVIDERS: SocialProvider[] = [
  { id: "google", label: "Google", mark: "G" },
  { id: "github", label: "GitHub", mark: "GH" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Errors = Partial<Record<"email" | "password", string>>;

function validate(values: SignInValues, min: number): Errors {
  const errors: Errors = {};
  if (!values.email.trim()) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = "That email address does not look right.";
  if (!values.password) errors.password = "Enter your password.";
  else if (values.password.length < min) errors.password = `Use at least ${min} characters.`;
  return errors;
}

/** A two-column sign in page: brand story on one side, a validated email and password form with social sign in on the other. */
export default function SplitPanelSignIn({
  brand = "Lumen",
  heading = "Welcome back",
  subheading = "Sign in to pick up where your team left off.",
  onSubmit,
  onSocial,
  onForgotPassword,
  onSignUp,
  providers = DEFAULT_PROVIDERS,
  error,
  loading: loadingProp,
  minPasswordLength = 8,
  quote = {
    text: "We moved our whole roadmap here in an afternoon. Planning reviews went from two hours to twenty minutes.",
    name: "Amara Osei",
    role: "Head of Product, Fernway",
    avatar: "https://i.pravatar.cc/96?img=45",
  },
  image = "https://picsum.photos/seed/lumen-sky/1200/1600",
  className,
}: SplitPanelSignInProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [values, setValues] = useState<SignInValues>({ email: "", password: "", remember: true });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const errors = validate(values, minPasswordLength);
  const show = (k: keyof Errors) => (touched[k] || submitted) && errors[k];
  const loading = loadingProp || pending !== null;
  const message = error ?? submitError;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setSubmitError(null);
    const errs = validate(values, minPasswordLength);
    if (errs.email || errs.password) {
      const first = e.currentTarget.querySelector<HTMLInputElement>(errs.email ? `#${CSS.escape(id)}-email` : `#${CSS.escape(id)}-password`);
      first?.focus();
      return;
    }
    setPending("form");
    try {
      await onSubmit?.({ ...values, email: values.email.trim() });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setPending(null);
    }
  };

  const handleSocial = async (providerId: string) => {
    setSubmitError(null);
    setPending(providerId);
    try {
      await onSocial?.(providerId);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not reach that provider.");
    } finally {
      setPending(null);
    }
  };

  const inputBase =
    "h-11 w-full rounded-xl border bg-background pl-10 text-sm text-foreground shadow-xs transition placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60";

  return (
    <div className={cn("grid min-h-screen w-full bg-background text-foreground lg:grid-cols-2", className)}>
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden lg:block">
        <img src={image} alt="" width={1200} height={1600} className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/40" aria-hidden />
        <div className="relative flex h-full flex-col justify-between p-10 text-white xl:p-14">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <span className="flex size-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <Sparkles className="size-4" />
            </span>
            {brand}
          </div>
          <figure className="max-w-md">
            <blockquote className="text-2xl leading-snug font-medium text-balance">&ldquo;{quote.text}&rdquo;</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <img src={quote.avatar} alt={quote.name} width={44} height={44} className="size-11 rounded-full object-cover ring-2 ring-white/30" />
              <span>
                <span className="block text-sm font-semibold">{quote.name}</span>
                <span className="block text-sm text-white/70">{quote.role}</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </aside>

      {/* Form panel */}
      <section aria-label="Sign in" className="flex items-center justify-center px-5 py-12 sm:px-8">
        <motion.div
          className="w-full max-w-sm"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <div className="mb-8 flex items-center gap-2 text-base font-semibold lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="size-4" />
            </span>
            {brand}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">{heading}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subheading}</p>

          <div className="mt-8 grid grid-cols-2 gap-3">
            {providers.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSocial(p.id)}
                disabled={loading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background text-sm font-medium shadow-xs transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60"
              >
                {pending === p.id ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <span
                    aria-hidden
                    className="flex size-5 items-center justify-center rounded-md bg-foreground text-[9px] font-bold text-background"
                  >
                    {p.mark}
                  </span>
                )}
                {p.label}
              </button>
            ))}
          </div>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or continue with email
            <span className="h-px flex-1 bg-border" />
          </div>

          <AnimatePresence>
            {message && (
              <motion.div
                role="alert"
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {message}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form noValidate onSubmit={handleSubmit} className="space-y-4" aria-busy={loading}>
            <div className="space-y-1.5">
              <label htmlFor={`${id}-email`} className="text-sm font-medium">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <input
                  id={`${id}-email`}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@company.com"
                  value={values.email}
                  disabled={loading}
                  onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  aria-invalid={!!show("email")}
                  aria-describedby={show("email") ? `${id}-email-error` : undefined}
                  className={cn(inputBase, "pr-3", show("email") ? "border-destructive" : "border-input")}
                />
              </div>
              {show("email") && (
                <p id={`${id}-email-error`} className="text-xs text-destructive">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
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
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Your password"
                  value={values.password}
                  disabled={loading}
                  onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  aria-invalid={!!show("password")}
                  aria-describedby={show("password") ? `${id}-password-error` : undefined}
                  className={cn(inputBase, "pr-11", show("password") ? "border-destructive" : "border-input")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {show("password") && (
                <p id={`${id}-password-error`} className="text-xs text-destructive">
                  {errors.password}
                </p>
              )}
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground select-none">
              <input
                type="checkbox"
                checked={values.remember}
                onChange={(e) => setValues((v) => ({ ...v, remember: e.target.checked }))}
                className="size-4 rounded border-input accent-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              />
              Keep me signed in for 30 days
            </label>

            <button
              type="submit"
              disabled={loading}
              className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:opacity-70"
            >
              {pending === "form" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            New to {brand}?{" "}
            <button
              type="button"
              onClick={onSignUp}
              className="rounded font-medium text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Create an account
            </button>
          </p>
        </motion.div>
      </section>
    </div>
  );
}
