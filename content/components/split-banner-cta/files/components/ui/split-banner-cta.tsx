import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CtaAction {
  label: string;
  href: string;
}

export interface SplitBannerCtaProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  primary?: CtaAction;
  /** Optional second button. Pass null to hide it. */
  secondary?: CtaAction | null;
  /** Short reassurance points under the buttons. */
  points?: string[];
  image?: { src: string; alt: string };
  /** Social proof line shown over the image. Pass null to hide it. */
  proof?: { text: string; avatars: string[] } | null;
  className?: string;
}

/** A landing-page call-to-action banner: bold headline, copy and two buttons on one side, a framed product image on the other. */
export default function SplitBannerCta({
  eyebrow = "Get started today",
  title = "Ship your next launch in days, not months",
  description = "Plan, build and review in one workspace your whole team actually enjoys. Set up takes five minutes.",
  primary = { label: "Start for free", href: "#signup" },
  secondary = { label: "Book a demo", href: "#demo" },
  points = ["Free for up to 5 people", "No credit card needed", "Cancel anytime"],
  image = { src: "https://picsum.photos/seed/workspace/960/720", alt: "A team working together at a desk" },
  proof = {
    text: "Joined by 12,400+ teams",
    avatars: ["https://i.pravatar.cc/80?img=12", "https://i.pravatar.cc/80?img=32", "https://i.pravatar.cc/80?img=45", "https://i.pravatar.cc/80?img=56"],
  },
  className,
}: SplitBannerCtaProps) {
  return (
    <section className={cn("mx-auto w-full max-w-6xl px-4 py-12 sm:px-6", className)} aria-labelledby="split-banner-cta-title">
      <div className="relative isolate overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-xl shadow-black/10">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
        />
        <div aria-hidden className="absolute -left-24 -top-24 -z-10 size-72 rounded-full bg-primary-foreground/10 blur-3xl" />

        <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-2 lg:gap-12 lg:p-14">
          <div>
            <p className="inline-flex items-center rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-xs font-medium">
              {eyebrow}
            </p>
            <h2 id="split-banner-cta-title" className="mt-5 text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.08] tracking-tight text-balance">
              {title}
            </h2>
            <p className="mt-4 max-w-lg text-pretty text-base text-primary-foreground/75 sm:text-lg">{description}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href={primary.href}
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary-foreground px-6 text-sm font-semibold text-primary shadow-sm outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                {primary.label}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
              </a>
              {secondary && (
                <a
                  href={secondary.href}
                  className="inline-flex h-12 items-center justify-center rounded-full border border-primary-foreground/25 px-6 text-sm font-semibold outline-none transition hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                >
                  {secondary.label}
                </a>
              )}
            </div>

            {points.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-primary-foreground/75">
                {points.map((p) => (
                  <li key={p} className="inline-flex items-center gap-1.5">
                    <Check className="size-4 text-primary-foreground" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-2 shadow-2xl shadow-black/20">
              <img
                src={image.src}
                alt={image.alt}
                width={960}
                height={720}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
            </div>
            {proof && (
              <div className="absolute -bottom-4 left-4 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-full border bg-card py-1.5 pl-1.5 pr-4 text-card-foreground shadow-lg sm:left-6">
                <div className="flex -space-x-2">
                  {proof.avatars.map((src) => (
                    <img key={src} src={src} alt="" width={32} height={32} className="size-8 rounded-full border-2 border-card object-cover" />
                  ))}
                </div>
                <span className="text-xs font-medium sm:text-sm">{proof.text}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
