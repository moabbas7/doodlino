"use client";

import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface HelperTextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Visible label above the field. */
  label?: string;
  /** Quiet hint shown under the field. Replaced by `error` when present. */
  helperText?: string;
  /** Error message. Marks the field invalid and is announced to screen readers. */
  error?: string;
  /** Shows a success tick and green border. */
  success?: boolean;
  /** Icon or text placed inside the field on the left. */
  leading?: ReactNode;
  /** Text or element attached to the right edge, e.g. ".com" or a button. */
  trailing?: ReactNode;
  /** Shows a live character count when `maxLength` is set. */
  showCount?: boolean;
  size?: "sm" | "md" | "lg";
  containerClassName?: string;
}

const SIZES = {
  sm: "h-9 text-sm",
  md: "h-10 text-sm",
  lg: "h-12 text-base",
};

/** A text input with label, helper or error text, adornments, password reveal and character count. */
const HelperTextInput = forwardRef<HTMLInputElement, HelperTextInputProps>(function HelperTextInput(
  {
    label = "Email address",
    helperText,
    error,
    success = false,
    leading,
    trailing,
    showCount = false,
    size = "md",
    type = "text",
    id,
    disabled,
    required,
    maxLength,
    className,
    containerClassName,
    onChange,
    value,
    defaultValue,
    ...props
  },
  ref,
) {
  const auto = useId();
  const inputId = id ?? `${auto}-input`;
  const hintId = `${auto}-hint`;
  const countId = `${auto}-count`;
  const [reveal, setReveal] = useState(false);
  const [innerLen, setInnerLen] = useState(() => String(defaultValue ?? "").length);
  const length = value !== undefined ? String(value).length : innerLen;
  const isPassword = type === "password";
  const message = error ?? helperText;
  const describedBy = [message ? hintId : null, showCount && maxLength ? countId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("grid w-full gap-1.5", containerClassName)}>
      {label && (
        <div className="flex items-baseline justify-between gap-3">
          <label
            htmlFor={inputId}
            className={cn("text-sm font-medium text-foreground", disabled && "cursor-not-allowed opacity-60")}
          >
            {label}
            {required && (
              <span className="ml-0.5 text-destructive" aria-hidden>
                *
              </span>
            )}
          </label>
          {showCount && maxLength ? (
            <span
              id={countId}
              aria-live="polite"
              className={cn(
                "text-xs tabular-nums text-muted-foreground",
                length >= maxLength && "font-medium text-destructive",
              )}
            >
              {length}/{maxLength}
            </span>
          ) : null}
        </div>
      )}

      <div
        className={cn(
          "group relative flex w-full items-stretch overflow-hidden rounded-xl border bg-background shadow-xs transition-[border-color,box-shadow] duration-200",
          "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25",
          error && "border-destructive focus-within:border-destructive focus-within:ring-destructive/20",
          success && !error && "border-emerald-500/70 focus-within:border-emerald-500 focus-within:ring-emerald-500/20",
          disabled && "cursor-not-allowed bg-muted opacity-60",
          SIZES[size],
        )}
      >
        {leading && (
          <span className="pointer-events-none flex items-center pl-3 text-muted-foreground [&_svg]:size-4" aria-hidden>
            {leading}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={isPassword && reveal ? "text" : type}
          disabled={disabled}
          required={required}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => {
            if (value === undefined) setInnerLen(e.target.value.length);
            onChange?.(e);
          }}
          className={cn(
            "min-w-0 flex-1 bg-transparent px-3 text-foreground outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed",
            "file:mr-3 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
            className,
          )}
          {...props}
        />
        {(error || success) && !isPassword && (
          <span className="flex items-center pr-3" aria-hidden>
            {error ? (
              <AlertCircle className="size-4 text-destructive" />
            ) : (
              <CheckCircle2 className="size-4 text-emerald-500" />
            )}
          </span>
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            disabled={disabled}
            aria-label={reveal ? "Hide password" : "Show password"}
            aria-pressed={reveal}
            className="mr-1 my-1 grid aspect-square place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            {reveal ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
        {trailing && (
          <span className="flex items-center border-l bg-muted/60 px-3 text-sm text-muted-foreground">{trailing}</span>
        )}
      </div>

      {message && (
        <p
          id={hintId}
          role={error ? "alert" : undefined}
          className={cn("flex items-start gap-1.5 text-xs leading-relaxed", error ? "text-destructive" : "text-muted-foreground")}
        >
          {message}
        </p>
      )}
    </div>
  );
});

export default HelperTextInput;
