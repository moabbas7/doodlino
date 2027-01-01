"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check, X } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GlideToggleSwitchProps {
  /** Controlled state. */
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Visible label, linked to the switch. */
  label?: ReactNode;
  /** Helper text under the label, read as the switch description. */
  description?: ReactNode;
  size?: "sm" | "md" | "lg";
  /** Show a check / cross inside the thumb. */
  showIcons?: boolean;
  disabled?: boolean;
  /** Put the label on the left and the switch on the right (settings-row layout). */
  labelPosition?: "left" | "right";
  /** Name for native form submission; posts "on" when checked. */
  name?: string;
  value?: string;
  id?: string;
  /** Accessible name when there is no visible label. */
  "aria-label"?: string;
  className?: string;
}

const SIZES = {
  sm: { track: "h-5 w-9", thumb: 16, travel: 16, icon: "size-2.5" },
  md: { track: "h-6 w-11", thumb: 20, travel: 20, icon: "size-3" },
  lg: { track: "h-8 w-14", thumb: 28, travel: 24, icon: "size-3.5" },
} as const;

export default function GlideToggleSwitch({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  label,
  description,
  size = "md",
  showIcons = false,
  disabled = false,
  labelPosition = "left",
  name,
  value = "on",
  id,
  "aria-label": ariaLabel,
  className,
}: GlideToggleSwitchProps) {
  const autoId = useId();
  const switchId = id ?? `${autoId}-switch`;
  const descId = `${autoId}-desc`;
  const [inner, setInner] = useState(defaultChecked);
  const checked = checkedProp ?? inner;
  const reduce = useReducedMotion();
  const s = SIZES[size];

  function toggle() {
    if (disabled) return;
    const next = !checked;
    if (checkedProp === undefined) setInner(next);
    onCheckedChange?.(next);
  }

  const control = (
    <button
      id={switchId}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ? undefined : (ariaLabel ?? "Toggle")}
      aria-describedby={description ? descId : undefined}
      disabled={disabled}
      onClick={toggle}
      data-state={checked ? "checked" : "unchecked"}
      className={cn(
        "group relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent p-[1px] transition-colors duration-200 outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-primary" : "bg-input dark:bg-muted-foreground/30",
        s.track,
      )}
    >
      <motion.span
        aria-hidden
        initial={false}
        animate={{ x: checked ? s.travel : 0 }}
        whileTap={disabled || reduce ? undefined : { scaleX: 1.18 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 600, damping: 34 }}
        style={{ width: s.thumb, height: s.thumb, originX: checked ? 1 : 0 }}
        className="pointer-events-none flex items-center justify-center rounded-full bg-background shadow-[0_1px_3px_rgba(0,0,0,0.25)] ring-0"
      >
        {showIcons &&
          (checked ? (
            <Check className={cn(s.icon, "text-primary")} strokeWidth={3} />
          ) : (
            <X className={cn(s.icon, "text-muted-foreground")} strokeWidth={3} />
          ))}
      </motion.span>
      {name && (
        <input type="checkbox" tabIndex={-1} aria-hidden name={name} value={value} checked={checked} readOnly className="sr-only" />
      )}
    </button>
  );

  if (!label) return <span className={cn("inline-flex", className)}>{control}</span>;

  const text = (
    <span className="min-w-0 flex-1">
      <label
        htmlFor={switchId}
        className={cn("block text-sm leading-snug font-medium", disabled ? "cursor-not-allowed text-muted-foreground" : "cursor-pointer text-foreground")}
      >
        {label}
      </label>
      {description && (
        <span id={descId} className="mt-0.5 block text-sm leading-snug text-muted-foreground">
          {description}
        </span>
      )}
    </span>
  );

  return (
    <div className={cn("flex items-start gap-4", className)}>
      {labelPosition === "left" ? (
        <>
          {text}
          <span className="pt-0.5">{control}</span>
        </>
      ) : (
        <>
          <span className="pt-0.5">{control}</span>
          {text}
        </>
      )}
    </div>
  );
}
