import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface QuoteTestimonial {
  quote: string;
  name: string;
  role: string;
  avatar: string;
  /** 1 to 5 stars. Omit to hide the rating. */
  rating?: number;
  /** Optional profile link shown as a handle under the name. */
  handle?: string;
  href?: string;
}

export interface SocialProofQuoteCardsProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  testimonials?: QuoteTestimonial[];
  className?: string;
}

const DEFAULT_TESTIMONIALS: QuoteTestimonial[] = [
  {
    quote:
      "We moved our whole onboarding flow over in a weekend. Activation went from 31% to 47% in the first month and support tickets dropped by a third.",
    name: "Maya Okafor",
    role: "Head of Growth, Fernway",
    avatar: "https://i.pravatar.cc/96?img=47",
    rating: 5,
    handle: "@mayabuilds",
    href: "#",
  },
  {
    quote:
      "The components are the right kind of opinionated. My designers stopped redlining spacing and started shipping actual features.",
    name: "Daniel Reyes",
    role: "Design Lead, Northpeak",
    avatar: "https://i.pravatar.cc/96?img=12",
    rating: 5,
    handle: "@dreyes",
    href: "#",
  },
  {
    quote:
      "Accessibility used to be the thing we patched before audits. Now keyboard and screen reader support just comes with every screen we build.",
    name: "Priya Natarajan",
    role: "Staff Engineer, Lumen Health",
    avatar: "https://i.pravatar.cc/96?img=32",
    rating: 4,
    handle: "@priyacodes",
    href: "#",
  },
  {
    quote: "Dark mode took us one afternoon instead of one quarter. That alone paid for the license.",
    name: "Tomás Lindqvist",
    role: "CTO, Briefcase",
    avatar: "https://i.pravatar.cc/96?img=59",
    rating: 5,
  },
  {
    quote:
      "Our marketing site scores 99 on Lighthouse and still feels alive. The motion is subtle enough that nobody complains about it.",
    name: "Hannah Cho",
    role: "Founder, Quietly",
    avatar: "https://i.pravatar.cc/96?img=5",
    rating: 5,
    handle: "@hannahcho",
    href: "#",
  },
  {
    quote:
      "I review a lot of UI kits. This is the first one where I did not have to rewrite the focus states before using it in production.",
    name: "Marcus Bell",
    role: "Frontend Consultant",
    avatar: "https://i.pravatar.cc/96?img=68",
    rating: 4,
  },
];

function Rating({ value }: { value: number }) {
  const v = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`Rated ${v} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          className={cn("size-4", i < v ? "fill-amber-400 text-amber-400" : "fill-muted text-muted-foreground/30")}
        />
      ))}
    </div>
  );
}

function QuoteCard({ t }: { t: QuoteTestimonial }) {
  return (
    <figure className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <span
        aria-hidden
        className="pointer-events-none absolute top-3 right-5 font-serif text-6xl leading-none text-muted-foreground/15 select-none"
      >
        &ldquo;
      </span>
      {typeof t.rating === "number" && <Rating value={t.rating} />}
      <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-foreground/90">
        <p>&ldquo;{t.quote}&rdquo;</p>
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-border pt-5">
        <img
          src={t.avatar}
          alt=""
          width={44}
          height={44}
          loading="lazy"
          className="size-11 shrink-0 rounded-full object-cover ring-2 ring-background"
        />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{t.name}</div>
          <div className="truncate text-xs text-muted-foreground">{t.role}</div>
        </div>
        {t.handle && t.href && (
          <a
            href={t.href}
            aria-label={`${t.name} profile, ${t.handle}`}
            className="ml-auto shrink-0 rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {t.handle}
          </a>
        )}
      </figcaption>
    </figure>
  );
}

export default function SocialProofQuoteCards({
  eyebrow = "Testimonials",
  title = "Loved by teams who ship every week",
  subtitle = "Over 4,200 product teams build their interfaces with us. Here is what a few of them say.",
  testimonials = DEFAULT_TESTIMONIALS,
  className,
}: SocialProofQuoteCardsProps) {
  return (
    <section className={cn("w-full bg-background px-4 py-16 text-foreground sm:px-6 sm:py-20", className)}>
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
          <p className="mt-4 text-base text-pretty text-muted-foreground">{subtitle}</p>
        </header>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <li key={t.name + t.quote.slice(0, 12)}>
              <QuoteCard t={t} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
