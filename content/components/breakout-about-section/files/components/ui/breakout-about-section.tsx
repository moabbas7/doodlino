import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface BreakoutAboutProps {
  eyebrow?: string;
  title: string;
  story: ReactNode;
  images: { src: string; alt: string }[];
  stats: { value: string; label: string }[];
  /** Customer or partner marks: inline SVG or small images. */
  logos?: { name: string; mark: ReactNode }[];
  className?: string;
}

/**
 * An About page section: a headline and story, a picture collage that breaks out of the grid,
 * a row of stats and a strip of customer marks. Renders on the server.
 */
export default function BreakoutAboutSection({ eyebrow, title, story, images, stats, logos, className }: BreakoutAboutProps) {
  const [a, b, c] = images;
  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-16", className)}>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          {eyebrow && <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>}
          <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h2>
          <div className="mt-6 space-y-4 text-muted-foreground text-pretty">{story}</div>
        </div>
        <div className="relative grid grid-cols-6 grid-rows-6 gap-3 sm:gap-4 lg:-mr-12 lg:-mt-6">
          {a && <img src={a.src} alt={a.alt} className="col-span-4 row-span-4 aspect-[4/3] size-full rounded-3xl object-cover shadow-sm" />}
          {b && <img src={b.src} alt={b.alt} className="col-span-2 col-start-5 row-span-3 size-full rounded-3xl object-cover shadow-sm" />}
          {c && <img src={c.src} alt={c.alt} className="col-span-3 col-start-3 row-span-2 row-start-5 size-full rounded-3xl object-cover shadow-sm ring-8 ring-background lg:-ml-16" />}
          <div className="col-span-2 col-start-1 row-span-2 row-start-5 grid place-content-center rounded-3xl bg-foreground p-4 text-background">
            <p className="font-display text-2xl font-semibold tabular-nums">{stats[0]?.value}</p>
            <p className="text-xs opacity-70">{stats[0]?.label}</p>
          </div>
        </div>
      </div>
      <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card p-6">
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
            <dd className="mt-2 font-display text-3xl font-semibold tracking-tight tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      {logos && logos.length > 0 && (
        <div className="mt-12">
          <p className="text-center text-sm text-muted-foreground">Trusted by teams at</p>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 text-muted-foreground">
            {logos.map((l) => <li key={l.name} className="flex items-center gap-2 text-sm font-semibold" title={l.name}>{l.mark}<span>{l.name}</span></li>)}
          </ul>
        </div>
      )}
    </section>
  );
}
