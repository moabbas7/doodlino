import { cn } from "@/lib/utils";

/** A dark pill button with a light sweep across it and a soft glow on hover. */
export function ShimmerButton({
  children,
  shimmerColor = "rgba(255,255,255,.55)",
  duration = 2.6,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  shimmerColor?: string;
  /** Seconds between sweeps. */
  duration?: number;
}) {
  return (
    <button
      type="button"
      className={cn(
        "group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full bg-zinc-950 px-7 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,.15),0_8px_24px_-8px_rgba(0,0,0,.5)] transition-transform outline-none hover:scale-[1.03] focus-visible:ring-4 focus-visible:ring-ring/30 active:scale-[0.98] dark:ring-1 dark:ring-white/15",
        className,
      )}
      {...props}
    >
      <style>{`
        @keyframes sb-sweep { 0% { transform: translateX(-120%) skewX(-20deg) } 60%,100% { transform: translateX(220%) skewX(-20deg) } }
        @media (prefers-reduced-motion: reduce) { .sb-sweep { animation: none !important; opacity: 0 } }
      `}</style>
      <span
        aria-hidden
        className="sb-sweep absolute inset-y-0 left-0 w-1/2"
        style={{ background: `linear-gradient(90deg, transparent, ${shimmerColor}, transparent)`, animation: `sb-sweep ${duration}s ease-in-out infinite` }}
      />
      <span
        aria-hidden
        className="absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: "radial-gradient(60% 120% at 50% 120%, rgba(129,140,248,.6), transparent)" }}
      />
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

export default ShimmerButton;
