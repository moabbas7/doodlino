import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StoryPost {
  title: string;
  excerpt: string;
  image: string;
  /** ISO date, e.g. "2026-03-14". Formatted in UTC so server and client agree. */
  date: string;
  author: { name: string; avatar?: string };
  href: string;
  tag?: string;
  readTime?: string;
}

export interface ThreeColumnStoryCardsProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  posts?: StoryPost[];
  viewAll?: { label: string; href: string };
  className?: string;
}

const DEFAULT_POSTS: StoryPost[] = [
  {
    title: "How we cut cold starts by 63% without rewriting a single function",
    excerpt: "A look at the snapshotting trick, the regressions we hit along the way and the dashboards that caught them.",
    image: "https://picsum.photos/seed/servers/800/500",
    date: "2026-11-28",
    author: { name: "Priya Raman", avatar: "https://i.pravatar.cc/80?img=47" },
    href: "#cold-starts",
    tag: "Engineering",
    readTime: "8 min read",
  },
  {
    title: "Designing an onboarding flow people actually finish",
    excerpt: "We tested five versions with 2,400 new users. The winner removed more than it added.",
    image: "https://picsum.photos/seed/sketchbook/800/500",
    date: "2026-11-12",
    author: { name: "Marcus Lee", avatar: "https://i.pravatar.cc/80?img=12" },
    href: "#onboarding",
    tag: "Design",
    readTime: "6 min read",
  },
  {
    title: "What a year of four-day weeks did to our shipping pace",
    excerpt: "Fewer meetings, sharper scopes and one surprising number from our release log.",
    image: "https://picsum.photos/seed/calendar/800/500",
    date: "2026-10-30",
    author: { name: "Elena Novak", avatar: "https://i.pravatar.cc/80?img=32" },
    href: "#four-day-week",
    tag: "Culture",
    readTime: "5 min read",
  },
];

const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : fmt.format(d);
}

/** A classic three-card blog section where each card is one big link with image, tag, excerpt and author. */
export default function ThreeColumnStoryCards({
  eyebrow = "From the blog",
  title = "Notes from the team",
  subtitle = "Deep dives, experiments and lessons from building the product every day.",
  posts = DEFAULT_POSTS,
  viewAll = { label: "View all posts", href: "#blog" },
  className,
}: ThreeColumnStoryCardsProps) {
  return (
    <section className={cn("w-full bg-background px-5 py-16 text-foreground sm:px-8 sm:py-20", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            {eyebrow && <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>}
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h2>
            {subtitle && <p className="mt-3 text-base text-pretty text-muted-foreground">{subtitle}</p>}
          </div>
          {viewAll && (
            <a
              href={viewAll.href}
              className="group inline-flex h-10 shrink-0 items-center gap-1.5 self-start rounded-lg border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:self-auto"
            >
              {viewAll.label}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </a>
          )}
        </div>

        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.href + post.title} className="h-full">
              <a
                href={post.href}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <img
                    src={post.image}
                    alt=""
                    width={800}
                    height={500}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  {post.tag && (
                    <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur">
                      {post.tag}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="text-xs text-muted-foreground">
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                    {post.readTime && <span aria-hidden> · </span>}
                    {post.readTime && <span>{post.readTime}</span>}
                  </p>
                  <h3 className="mt-2 text-lg leading-snug font-semibold tracking-tight text-balance">
                    {post.title}
                    <ArrowUpRight
                      className="ml-1 inline size-4 -translate-y-px text-muted-foreground opacity-0 transition-all group-hover:opacity-100"
                      aria-hidden
                    />
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                  <div className="mt-auto flex items-center gap-3 pt-6">
                    {post.author.avatar ? (
                      <img
                        src={post.author.avatar}
                        alt=""
                        width={32}
                        height={32}
                        className="size-8 rounded-full object-cover ring-2 ring-background"
                      />
                    ) : (
                      <span className="grid size-8 place-items-center rounded-full bg-muted text-xs font-semibold" aria-hidden>
                        {post.author.name.slice(0, 1)}
                      </span>
                    )}
                    <span className="text-sm font-medium">{post.author.name}</span>
                  </div>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
