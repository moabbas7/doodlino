"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "rounded" | "square";
export type AvatarStatus = "online" | "away" | "busy" | "offline";

export interface FallbackInitialsAvatarProps {
  /** Full name, used for the alt text and the initials fallback. */
  name?: string;
  /** Image URL. When it is missing or fails to load, initials are shown. */
  src?: string;
  size?: AvatarSize;
  shape?: AvatarShape;
  status?: AvatarStatus;
  /** Draw a ring around the avatar (useful in stacks or on images). */
  ring?: boolean;
  /** Use a soft tinted fallback derived from the name, or the neutral muted style. */
  fallbackTone?: "tinted" | "muted";
  /** Makes the avatar a focusable button. */
  onClick?: () => void;
  className?: string;
}

const SIZES: Record<AvatarSize, { box: string; text: string; dot: string; px: number }> = {
  xs: { box: "size-6", text: "text-[10px]", dot: "size-1.5 ring-1", px: 24 },
  sm: { box: "size-8", text: "text-xs", dot: "size-2 ring-2", px: 32 },
  md: { box: "size-10", text: "text-sm", dot: "size-2.5 ring-2", px: 40 },
  lg: { box: "size-14", text: "text-lg", dot: "size-3.5 ring-2", px: 56 },
  xl: { box: "size-20", text: "text-2xl", dot: "size-4 ring-[3px]", px: 80 },
};

const SHAPES: Record<AvatarShape, string> = {
  circle: "rounded-full",
  rounded: "rounded-xl",
  square: "rounded-md",
};

const STATUS: Record<AvatarStatus, { color: string; label: string }> = {
  online: { color: "bg-emerald-500", label: "Online" },
  away: { color: "bg-amber-400", label: "Away" },
  busy: { color: "bg-rose-500", label: "Busy" },
  offline: { color: "bg-zinc-400", label: "Offline" },
};

const TINTS = [
  "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "bg-rose-500/15 text-rose-700 dark:text-rose-300",
  "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
];

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
  return (first + last).toUpperCase();
}

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function AvatarImage({ src, alt, px, onFail }: { src: string; alt: string; px: number; onFail: () => void }) {
  return (
    <img
      src={src}
      alt={alt}
      width={px}
      height={px}
      loading="lazy"
      decoding="async"
      onError={onFail}
      className="size-full object-cover"
    />
  );
}

function AvatarFace({ src, ...rest }: { src?: string; name: string; px: number; text: string; tone: string }) {
  const [failed, setFailed] = useState(false);
  const showImage = !!src && !failed;
  return showImage ? (
    <AvatarImage src={src} alt={rest.name} px={rest.px} onFail={() => setFailed(true)} />
  ) : (
    <span
      role="img"
      aria-label={rest.name}
      className={cn("flex size-full items-center justify-center font-semibold tracking-wide select-none", rest.text, rest.tone)}
    >
      {getInitials(rest.name)}
    </span>
  );
}

/** An avatar that shows a photo and falls back to coloured initials when there is no image or it fails to load. */
export default function FallbackInitialsAvatar({
  name = "Maya Lindqvist",
  src,
  size = "md",
  shape = "circle",
  status,
  ring = false,
  fallbackTone = "tinted",
  onClick,
  className,
}: FallbackInitialsAvatarProps) {
  const s = SIZES[size];
  const tone = fallbackTone === "tinted" ? TINTS[hash(name) % TINTS.length] : "bg-muted text-muted-foreground";
  const inner = (
    <>
      <span className={cn("block size-full overflow-hidden", SHAPES[shape])}>
        {/* keyed by src so a new image gets a fresh load attempt */}
        <AvatarFace key={src ?? "none"} src={src} name={name} px={s.px} text={s.text} tone={tone} />
      </span>
      {status && (
        <span
          className={cn(
            "absolute right-0 bottom-0 block rounded-full ring-background",
            shape === "circle" ? "translate-x-[5%] translate-y-[5%]" : "translate-x-1/4 translate-y-1/4",
            s.dot,
            STATUS[status].color,
          )}
          aria-label={STATUS[status].label}
          role="status"
        />
      )}
    </>
  );
  const base = cn(
    "relative inline-flex shrink-0 bg-muted",
    SHAPES[shape],
    s.box,
    ring && "ring-2 ring-background",
    className,
  );
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Open profile of ${name}`}
        className={cn(
          base,
          "cursor-pointer transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
        )}
      >
        {inner}
      </button>
    );
  }
  return <span className={base}>{inner}</span>;
}

export interface AvatarStackProps {
  people: { name: string; src?: string }[];
  size?: AvatarSize;
  max?: number;
  className?: string;
}

/** Overlapping avatars with a "+N" counter for the rest. */
export function AvatarStack({ people, size = "md", max = 4, className }: AvatarStackProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  const s = SIZES[size];
  return (
    <div className={cn("flex items-center -space-x-2.5", className)} role="group" aria-label={`${people.length} people`}>
      {shown.map((p) => (
        <FallbackInitialsAvatar key={p.name} name={p.name} src={p.src} size={size} ring />
      ))}
      {rest > 0 && (
        <span
          className={cn(
            "relative inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-background",
            s.box,
            s.text,
          )}
          aria-label={`${rest} more`}
        >
          +{rest}
        </span>
      )}
    </div>
  );
}
