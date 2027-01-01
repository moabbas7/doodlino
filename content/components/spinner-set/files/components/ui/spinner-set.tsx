import { cn } from "@/lib/utils";

export type SpinnerVariant = "ring" | "dots" | "bars" | "orbit" | "pulse";

const CSS = `
@keyframes ss-spin { to { transform: rotate(1turn) } }
@keyframes ss-bounce { 0%,80%,100% { transform: scale(.4); opacity:.4 } 40% { transform: scale(1); opacity:1 } }
@keyframes ss-bar { 0%,100% { transform: scaleY(.35) } 50% { transform: scaleY(1) } }
@keyframes ss-pulse { 0% { transform: scale(.2); opacity: 1 } 100% { transform: scale(1); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .ss * { animation-duration: 2.4s !important } }
`;

/** Five small loaders that inherit the current text colour. */
export function Spinner({
  variant = "ring",
  size = 32,
  label = "Loading",
  className,
}: {
  variant?: SpinnerVariant;
  /** Size in pixels. */
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <span role="status" aria-label={label} className={cn("ss relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <style>{CSS}</style>
      {variant === "ring" && (
        <span
          className="size-full rounded-full border-[3px] border-current border-r-transparent opacity-90"
          style={{ animation: "ss-spin .8s linear infinite" }}
        />
      )}
      {variant === "dots" && (
        <span className="flex gap-[12%]">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="rounded-full bg-current"
              style={{ width: size / 4.5, height: size / 4.5, animation: `ss-bounce 1.2s ${i * 0.16}s ease-in-out infinite both` }}
            />
          ))}
        </span>
      )}
      {variant === "bars" && (
        <span className="flex h-full items-center gap-[10%]">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-full rounded-full bg-current" style={{ width: size / 8, animation: `ss-bar 1s ${i * 0.12}s ease-in-out infinite` }} />
          ))}
        </span>
      )}
      {variant === "orbit" && (
        <>
          <span className="absolute inset-0 rounded-full border-2 border-current opacity-20" />
          <span className="absolute inset-0" style={{ animation: "ss-spin 1.1s cubic-bezier(.5,.15,.5,.85) infinite" }}>
            <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current" style={{ width: size / 4, height: size / 4 }} />
          </span>
        </>
      )}
      {variant === "pulse" && (
        <>
          {[0, 1].map((i) => (
            <span key={i} className="absolute inset-0 rounded-full bg-current" style={{ animation: `ss-pulse 1.6s ${i * 0.8}s ease-out infinite` }} />
          ))}
        </>
      )}
    </span>
  );
}

export default Spinner;
