"use client";

import { cn } from "@/lib/utils";
import XrayLens from "@/components/ui/xray-lens";

/** A measurement on the blueprint. */
function Note({ children, className }: { children: string; className: string }) {
  return <span className={cn("absolute whitespace-nowrap font-mono text-[10px] text-[#ffd166]", className)}>{children}</span>;
}

/** One ticket, drawn twice: finished, and as its own blueprint. */
function Ticket({ plan = false }: { plan?: boolean }) {
  const line = "outline outline-1 -outline-offset-1 outline-dashed outline-[#8fb6ff]";
  return (
    <div className={cn("relative h-[440px] w-full p-4 sm:p-8", plan ? "bg-[#0f2b5c] text-[#cfe0ff]" : "bg-[#fff4e6] text-[#2b1a12]")} style={plan ? { backgroundImage: "linear-gradient(#ffffff14 1px,transparent 1px),linear-gradient(90deg,#ffffff14 1px,transparent 1px)", backgroundSize: "20px 20px" } : undefined}>
      <div className={cn("relative flex h-full flex-col overflow-hidden rounded-3xl", plan ? "outline outline-1 -outline-offset-1 outline-[#8fb6ff]" : "bg-white shadow-xl shadow-orange-950/10")}>
        <div className={cn("relative h-40 shrink-0", plan && line)}>
          {plan ? (
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="size-full" stroke="#8fb6ff" strokeWidth="0.3"><path d="M0 0l100 40M100 0L0 40" vectorEffect="non-scaling-stroke" strokeWidth="1" /></svg>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1000&q=80&auto=format&fit=crop" alt="Wooden boathouse on a mountain lake" className="size-full object-cover" />
          )}
          {plan && <Note className="left-3 top-3">img, 160 px, cover</Note>}
        </div>
        <div className="relative flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div className="relative w-fit">
            <p className={cn("text-2xl font-bold leading-tight tracking-tight sm:text-3xl", plan && line)}>Night train to the lake</p>
            <p className={cn("mt-1 w-fit text-sm", plan ? line : "opacity-65")}>Friday 22:14, arrives with the sun</p>
            {plan && <Note className="-top-4 left-0">h2, 30/1.2, bold</Note>}
          </div>
          <div className="flex items-end justify-between gap-3">
            <div className="flex gap-4 sm:gap-6">
              {[["Coach", "12"], ["Bed", "31A"], ["Platform", "4"]].map(([a, b]) => (
                <div key={a} className={cn(plan && line)}>
                  <p className={cn("text-xs", !plan && "opacity-60")}>{a}</p>
                  <p className="text-lg font-semibold tabular-nums">{b}</p>
                </div>
              ))}
            </div>
            <div className="relative shrink-0">
              <span className={cn("grid h-11 place-items-center rounded-full px-5 text-sm font-semibold", plan ? "outline outline-1 -outline-offset-1 outline-[#8fb6ff]" : "bg-[#e2553f] text-white")}>Board</span>
              {plan && <Note className="-top-4 right-0">44 px, r 999</Note>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-2xl p-4 sm:p-8">
      <XrayLens inside={<Ticket plan />} rest={[0.36, 0.6]} radius={104} className="rounded-[2rem]">
        <Ticket />
      </XrayLens>
    </div>
  );
}
