import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BlogPost {
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  /** ISO date. */
  date: string;
  author: string;
  tag?: string;
  href: string;
}

export interface SideImageBlogListProps {
  title?: string;
  intro?: string;
  posts: BlogPost[];
  className?: string;
}

const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Blog posts as wide rows, text on the left and a large picture on the right. Each row is one link. Renders on the server. */
export default function SideImageBlogList({ title = "From the blog", intro, posts, className }: SideImageBlogListProps) {
  return (
    <section className={cn("mx-auto w-full max-w-5xl px-4 py-16", className)}>
      <div className="max-w-2xl">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
        {intro && <p className="mt-3 text-muted-foreground text-pretty">{intro}</p>}
      </div>
      <ul className="mt-10 grid gap-6">
        {posts.map((p) => (
          <li key={p.href}>
            <a href={p.href} className="group grid overflow-hidden rounded-3xl border bg-card outline-none transition-shadow hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring md:grid-cols-[1fr_1.1fr]">
              <div className="order-2 flex flex-col p-6 md:order-1 md:p-8">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {p.tag && <span className="rounded-full bg-muted px-2.5 py-1 font-medium text-foreground">{p.tag}</span>}
                  <time dateTime={p.date}>{fmt.format(new Date(p.date))}</time>
                </div>
                <h3 className="mt-4 text-xl font-semibold tracking-tight text-balance sm:text-2xl">{p.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground text-pretty">{p.excerpt}</p>
                <div className="mt-auto flex items-center justify-between pt-6 text-sm">
                  <span className="font-medium">{p.author}</span>
                  <span className="inline-flex items-center gap-1 font-medium">Read <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                </div>
              </div>
              <div className="order-1 aspect-[16/10] overflow-hidden bg-muted md:order-2 md:aspect-auto md:min-h-72">
                <img src={p.image} alt={p.imageAlt} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
