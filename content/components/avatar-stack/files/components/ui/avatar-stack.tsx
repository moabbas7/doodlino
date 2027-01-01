"use client";

import { cn } from "@/lib/utils";

export interface Person {
  name: string;
  /** Optional photo URL; initials are shown without it. */
  src?: string;
  online?: boolean;
}

const TINTS = ["#f97316", "#0ea5e9", "#10b981", "#a855f7", "#ef4444", "#eab308", "#14b8a6", "#6366f1"];

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AvatarStack({
  people,
  max = 5,
  size = 40,
  onMoreClick,
  className,
}: {
  people: Person[];
  max?: number;
  /** Avatar size in pixels. */
  size?: number;
  onMoreClick?: () => void;
  className?: string;
}) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className={cn("group flex items-center", className)}>
      {shown.map((p, i) => (
        <div
          key={p.name}
          className="relative -ml-3 transition-[margin] duration-300 ease-out first:ml-0 group-hover:-ml-1 group-hover:first:ml-0"
          style={{ zIndex: shown.length - i }}
        >
          <div
            tabIndex={0}
            aria-label={p.name}
            className="peer relative flex items-center justify-center overflow-hidden rounded-full border-2 border-background text-xs font-semibold text-white transition-transform outline-none hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:ring-2 focus-visible:ring-ring"
            style={{ width: size, height: size, background: TINTS[i % TINTS.length] }}
          >
            {p.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.src} alt="" className="size-full object-cover" />
            ) : (
              initials(p.name)
            )}
          </div>
          {p.online && <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-background bg-emerald-500" aria-hidden />}
          <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 scale-90 rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background opacity-0 transition-all peer-hover:scale-100 peer-hover:opacity-100 peer-focus-visible:scale-100 peer-focus-visible:opacity-100">
            {p.name}
            {p.online ? " · online" : ""}
          </span>
        </div>
      ))}
      {rest > 0 && (
        <button
          type="button"
          onClick={onMoreClick}
          aria-label={`${rest} more people`}
          className="relative -ml-3 flex items-center justify-center rounded-full border-2 border-background bg-muted text-xs font-semibold transition-[margin] duration-300 group-hover:-ml-1 hover:bg-accent"
          style={{ width: size, height: size }}
        >
          +{rest}
        </button>
      )}
    </div>
  );
}

export default AvatarStack;
