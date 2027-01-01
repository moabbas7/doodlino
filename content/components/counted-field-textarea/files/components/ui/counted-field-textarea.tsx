"use client";

import { forwardRef, useId, useState, type TextareaHTMLAttributes } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CountedFieldTextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "children"> {
  label?: string;
  /** Muted text under the field. Hidden while an error is shown. */
  helperText?: string;
  /** Error message. When set the field turns red and is marked aria-invalid. */
  error?: string;
  /** Show a live character counter when maxLength is set. */
  showCount?: boolean;
  /** Mark the label with "Optional" when the field is not required. */
  showOptional?: boolean;
  /** Grow with the content between rows and maxRows. */
  autoGrow?: boolean;
  maxRows?: number;
  containerClassName?: string;
}

/** A textarea field with label, helper or error text, a live counter ring and optional auto-grow. Forwards its ref. */
const CountedFieldTextarea = forwardRef<HTMLTextAreaElement, CountedFieldTextareaProps>(function CountedFieldTextarea(
  {
    label = "Message",
    helperText,
    error,
    showCount = true,
    showOptional = true,
    autoGrow = true,
    maxRows = 10,
    rows = 4,
    maxLength,
    required,
    disabled,
    id,
    value,
    defaultValue,
    onChange,
    onInput,
    className,
    containerClassName,
    style,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const fieldId = id ?? `${autoId}-field`;
  const helpId = `${fieldId}-help`;
  const countId = `${fieldId}-count`;
  const [innerLen, setInnerLen] = useState(() => String(defaultValue ?? "").length);
  const length = value !== undefined ? String(value).length : innerLen;
  const ratio = maxLength ? Math.min(length / maxLength, 1) : 0;
  const near = maxLength ? length >= maxLength * 0.9 : false;
  const R = 8;
  const C = 2 * Math.PI * R;

  const grow = (el: HTMLTextAreaElement) => {
    if (!autoGrow) return;
    const line = parseFloat(getComputedStyle(el).lineHeight) || 22;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight + 2, line * maxRows + 24)}px`;
  };

  const describedBy = [error || helperText ? helpId : null, showCount && maxLength ? countId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("w-full", containerClassName)}>
      {label && (
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <label htmlFor={fieldId} className={cn("text-sm font-medium text-foreground", disabled && "opacity-60")}>
            {label}
            {required && (
              <span className="ml-0.5 text-destructive" aria-hidden>
                *
              </span>
            )}
          </label>
          {!required && showOptional && <span className="text-xs text-muted-foreground">Optional</span>}
        </div>
      )}

      <div
        className={cn(
          "group relative rounded-xl border bg-background shadow-xs transition-[border-color,box-shadow]",
          "focus-within:ring-4",
          error
            ? "border-destructive focus-within:ring-destructive/15"
            : "border-border hover:border-foreground/25 focus-within:border-foreground/30 focus-within:ring-ring/15",
          disabled && "cursor-not-allowed bg-muted/50 opacity-60 hover:border-border",
        )}
      >
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          maxLength={maxLength}
          required={required}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => {
            setInnerLen(e.target.value.length);
            grow(e.currentTarget);
            onChange?.(e);
          }}
          onInput={onInput}
          style={style}
          className={cn(
            "block w-full resize-none bg-transparent px-3.5 pt-3 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
            showCount && maxLength ? "pb-9" : "pb-3",
            !autoGrow && "resize-y",
            className,
          )}
          {...rest}
        />
        {showCount && maxLength ? (
          <div
            id={countId}
            className={cn(
              "pointer-events-none absolute right-3 bottom-2.5 flex items-center gap-1.5 text-xs tabular-nums",
              near ? "text-destructive" : "text-muted-foreground",
            )}
          >
            <svg viewBox="0 0 20 20" className="size-4 -rotate-90" aria-hidden>
              <circle cx="10" cy="10" r={R} fill="none" strokeWidth="2.5" className="stroke-muted" />
              <circle
                cx="10"
                cy="10"
                r={R}
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - ratio)}
                className={cn("transition-[stroke-dashoffset] duration-200", near ? "stroke-destructive" : "stroke-primary")}
              />
            </svg>
            <span>
              {length}/{maxLength}
              <span className="sr-only"> characters used</span>
            </span>
          </div>
        ) : null}
      </div>

      {(error || helperText) && (
        <p
          id={helpId}
          role={error ? "alert" : undefined}
          className={cn("mt-1.5 flex items-start gap-1.5 text-xs", error ? "text-destructive" : "text-muted-foreground")}
        >
          {error && <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden />}
          {error || helperText}
        </p>
      )}
    </div>
  );
});

export default CountedFieldTextarea;
