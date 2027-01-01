import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CardGrid, ComponentCard } from "@/components/cards/ComponentCard";
import { ActionButtons } from "@/components/detail/ActionButtons";
import { InstallSteps } from "@/components/detail/InstallSteps";
import { PreviewPanel } from "@/components/detail/PreviewPanel";
import { PropsTable } from "@/components/detail/PropsTable";
import { getMeta, importLineOf } from "@/lib/content";
import { bySlug, components, formatDate, inCategory } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() { return components.map((c) => ({ slug: c.slug })); }

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const item = bySlug(slug);
  if (!item) return {};
  const title = `${item.name}: free React ${item.category.toLowerCase()} component`;
  const images = [{ url: `${SITE_URL}/og/${slug}.jpg`, width: 1200, height: 630, alt: `${item.name}, a free React component on Doodlino` }];
  return {
    title,
    description: item.description,
    alternates: { canonical: `/components/${slug}/` },
    openGraph: { type: "article", title: `${item.name} on Doodlino`, description: item.description, url: `/components/${slug}/`, images },
    twitter: { card: "summary_large_image", title: `${item.name} on Doodlino`, description: item.description, images: images.map((i) => i.url) },
  };
}

export default async function Page({ params }: Params) {
  const { slug } = await params;
  const item = bySlug(slug);
  const meta = item ? getMeta(slug) : null;
  if (!item || !meta) notFound();

  const index = components.findIndex((c) => c.slug === slug);
  const previous = index > 0 ? components[index - 1] : null;
  const next = index < components.length - 1 ? components[index + 1] : null;

  // Up to 3 from the same category, starting with the ones that follow this one.
  const family = inCategory(item.categorySlug);
  const at = family.findIndex((c) => c.slug === slug);
  const related = [...family.slice(at + 1), ...family.slice(0, Math.max(at, 0))].slice(0, 3);

  const details: { label: string; value: React.ReactNode; mono?: boolean }[] = [
    { label: "Added", value: formatDate(meta.added || item.added) },
    { label: "Category", value: <Link href={`/categories/${item.categorySlug}/`} className="underline decoration-line underline-offset-4 hover:decoration-ink">{item.category}</Link> },
    { label: "Made for", value: meta.madeFor },
    { label: "Price", value: "Free" },
    { label: "Code", value: meta.lines ? `${meta.lines.toLocaleString("en-US")} ${meta.lines === 1 ? "line" : "lines"}` : "" },
    { label: "Dependencies", value: meta.dependencies.join(", "), mono: true },
    { label: "Reduced motion", value: meta.reducedMotion },
    { label: "Drawn with", value: meta.drawnWith },
  ].filter((d) => d.value);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Components", item: `${SITE_URL}/components/` },
      { "@type": "ListItem", position: 2, name: item.category, item: `${SITE_URL}/categories/${item.categorySlug}/` },
      { "@type": "ListItem", position: 3, name: item.name, item: `${SITE_URL}/components/${slug}/` },
    ],
  };

  return (
    <div className="px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pt-7">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Breadcrumb trail={[{ label: "Components", href: "/components/" }, { label: item.category, href: `/categories/${item.categorySlug}/` }, { label: item.name }]} />

      <header className="mt-5">
        <h1 className="type-title text-[2rem] sm:text-[2.5rem]">
          {item.name}
          {item.isNew && <span className="ml-3 inline-block rounded-full bg-main px-2.5 py-1 align-middle text-[0.75rem] font-bold leading-4 tracking-normal text-main-ink">New</span>}
        </h1>
        <p className="mt-3 max-w-2xl text-[1.0625rem] leading-relaxed text-soft">{item.description}</p>
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
          <div className="lg:order-2"><ActionButtons slug={slug} name={item.name} /></div>
          {item.tags.length > 0 && (
            <ul aria-label="Tags" className="flex min-w-0 flex-wrap gap-x-3 gap-y-1 text-[0.8125rem] text-soft lg:order-1 lg:pb-1">
              {item.tags.map((t) => <li key={t}>#{t}</li>)}
            </ul>
          )}
        </div>
      </header>

      <div className="mt-6"><PreviewPanel slug={slug} name={item.name} /></div>

      <div className="mt-12 grid gap-x-12 gap-y-14 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 xl:col-start-1">
          <InstallSteps install={meta.install} importLine={importLineOf(meta)} fileCount={meta.files.length} />
        </div>
        <section aria-labelledby="details" className="min-w-0 xl:col-start-2 xl:row-span-3 xl:row-start-1">
          <h2 id="details" className="type-head text-[1.375rem]">Details</h2>
          <dl className="mt-2 text-[0.9375rem]">
            {details.map((d) => (
              <div key={d.label} className="flex items-baseline justify-between gap-6 border-b border-line py-3 last:border-0">
                <dt className="shrink-0 text-soft">{d.label}</dt>
                <dd className={`min-w-0 break-words text-right ${d.mono ? "font-mono text-[0.8125rem]" : ""}`}>{d.value}</dd>
              </div>
            ))}
          </dl>
        </section>
        {meta.props.length > 0 && <div className="min-w-0 xl:col-start-1"><PropsTable groups={meta.props} /></div>}
        {meta.credits.length > 0 && (
          <section aria-labelledby="credits" className="min-w-0 xl:col-start-1">
            <h2 id="credits" className="type-head text-[1.375rem]">Credits</h2>
            <ul className="mt-3 space-y-1.5 text-[0.9375rem] leading-relaxed text-soft">
              {meta.credits.map((c) => <li key={c} className="break-words">{c}</li>)}
            </ul>
          </section>
        )}
      </div>

      {related.length > 0 && (
        <section aria-labelledby="more" className="mt-16">
          <h2 id="more" className="type-head text-[1.375rem]">More {item.category}</h2>
          <div className="mt-5"><CardGrid>{related.map((r) => <ComponentCard key={r.slug} item={r} />)}</CardGrid></div>
        </section>
      )}

      {(previous || next) && (
        <nav aria-label="Previous and next component" className="mt-16 flex items-start justify-between gap-6 border-t border-line pt-6">
          {previous ? (
            <Link href={`/components/${previous.slug}/`} className="group min-w-0 rounded-lg">
              <span className="flex items-center gap-1 text-[0.8125rem] text-soft"><ChevronLeft className="size-3.5" aria-hidden />Previous</span>
              <span className="mt-1 block truncate font-medium underline-offset-4 group-hover:underline">{previous.name}</span>
            </Link>
          ) : <span />}
          {next && (
            <Link href={`/components/${next.slug}/`} className="group min-w-0 rounded-lg text-right">
              <span className="flex items-center justify-end gap-1 text-[0.8125rem] text-soft">Next<ChevronRight className="size-3.5" aria-hidden /></span>
              <span className="mt-1 block truncate font-medium underline-offset-4 group-hover:underline">{next.name}</span>
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
