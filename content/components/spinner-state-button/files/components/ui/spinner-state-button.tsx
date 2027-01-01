"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const spinnerStateButtonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap select-none transition-[background-color,color,box-shadow,transform,opacity] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm shadow-black/10 hover:bg-primary/90 [box-shadow:inset_0_1px_0_rgb(255_255_255/0.12)]",
        destructive: "bg-red-600 text-white shadow-sm shadow-black/10 hover:bg-red-600/90 focus-visible:ring-red-500",
        outline: "border border-border bg-background text-foreground shadow-xs hover:bg-muted",
        secondary: "bg-muted text-foreground hover:bg-muted/70",
        ghost: "text-foreground hover:bg-muted",
        link: "h-auto px-0 text-primary underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        sm: "h-8 px-3 text-xs [&_svg]:size-3.5",
        default: "h-9 px-4 [&_svg]:size-4",
        lg: "h-11 px-6 text-base [&_svg]:size-[18px]",
        icon: "size-9 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface SpinnerStateButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof spinnerStateButtonVariants> {
  /** Render the child element (e.g. a link) with button styles instead of a <button>. */
  asChild?: boolean;
  /** Shows a spinner, disables the button and sets aria-busy. */
  loading?: boolean;
  /** Label to show while loading. Defaults to the normal children. */
  loadingText?: ReactNode;
  /** Icon placed before the label. Replaced by the spinner while loading. */
  leftIcon?: ReactNode;
  /** Icon placed after the label. */
  rightIcon?: ReactNode;
}

/**
 * A button with cva variants and sizes, a loading state with spinner and aria-busy,
 * optional icons, ref forwarding and full pass-through of native button props.
 */
const SpinnerStateButton = forwardRef<HTMLButtonElement, SpinnerStateButtonProps>(function SpinnerStateButton(
  {
    className,
    variant,
    size,
    asChild = false,
    loading = false,
    loadingText,
    leftIcon,
    rightIcon,
    disabled,
    children = "Continue",
    type,
    ...props
  },
  ref,
) {
  const classes = cn(spinnerStateButtonVariants({ variant, size }), className);

  if (asChild) {
    return (
      <Slot ref={ref} className={classes} aria-busy={loading || undefined} {...props}>
        {children}
      </Slot>
    );
  }

  const spinner = <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden />;

  return (
    <button
      ref={ref}
      type={type ?? "button"}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? spinner : leftIcon}
      {size === "icon" && loading ? null : (
        <span className="inline-flex items-center">{loading && loadingText ? loadingText : children}</span>
      )}
      {!loading && rightIcon}
      {loading && <span className="sr-only">Loading</span>}
    </button>
  );
});

export default SpinnerStateButton;
