import type { Metadata } from "next";
import Link from "next/link";
import { components, newest, popularCategories, formatDate, totals } from "@/lib/data";
import { SITE_NAME } from "@/lib/site";
import { mona } from "@/lib/font";
import { SPOTLIGHT, SPOTLIGHT_TABS } from "@/config/catalog.mjs";
import { ComponentCard } from "@/components/cards/ComponentCard";
import { FinderHome } from "@/components/finder/FinderHome";
import { HeroDoodle } from "@/components/home/HeroDoodle";
import { Rise } from "@/components/Rise";
import { SectionHead } from "@/components/home/SectionHead";
import { Spotlight } from "@/components/home/Spotlight";
import { CategoryCloud } from "@/components/home/CategoryCloud";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Faq } from "@/components/home/Faq";
import { FAQ } from "@/components/home/faqData";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME}: the cure for AI slop` },
  description: `${totals.components} free animated React components your AI can't mess up. Tell Doodlino what you want, copy the prompt, and paste it into Claude, Cursor or Lovable.`,
  alternates: { canonical: "/" },
};

const LINE1 = "F*ck AI slop.";
// Runs as the headline is read, before any other script. The letters drop in only if the font is already here (or arrives within a fifth of a second).
// Otherwise the headline simply shows. With no scripts at all it also simply shows.
const HERO_SCRIPT = `(function(){var d=document.documentElement,done=0;function go(a){if(done)return;done=1;d.classList.remove("hero-wait");if(a)d.classList.add("hero-go")}try{if(!document.fonts||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var f="900 1em "+${JSON.stringify(mona.style.fontFamily.split(",")[0].trim())};if(document.fonts.check(f))return go(1);d.classList.add("hero-wait");document.fonts.load(f).then(function(l){go(l&&l.length?1:0)},function(){go(0)});setTimeout(function(){go(0)},200)}catch(e){go(0)}})()`;

// Only the few fields each part needs go to the browser, never the full list.
const pick = (slugs: string[]) => slugs.map((s) => components.find((c) => c.slug === s)).filter((c) => c !== undefined);
const spotlight = pick(SPOTLIGHT).map(({ slug, name, description }) => ({ slug, name, description, tab: (SPOTLIGHT_TABS as Record<string, string>)[slug] || name.split(" ").slice(0, 2).join(" ") }));
const fresh = newest(components.filter((c) => c.isNew)).slice(0, 6).map(({ slug, name, category, isNew }) => ({ slug, name, category, isNew }));
const cloud = popularCategories(24).map(({ slug, name, count, cover, loop, zoom }) => ({ slug, name, count, cover, loop, zoom }));

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function Home() {
  return (
    <div className="px-4 pb-8 sm:px-6 lg:px-8">
      <section aria-labelledby="home-title" className="@container pt-6 text-center sm:pt-8">
        <div className="hero">
          <h1 id="home-title" aria-label="F*ck AI slop. Vibe code with taste.">
            <span className="hero-line1" aria-hidden>
              {[...LINE1].map((ch, i) => <span key={i} className={i === 0 ? "hero-letter hero-f" : "hero-letter"} style={{ "--i": i } as React.CSSProperties}>{ch}</span>)}
              <svg className="hero-scribble" viewBox="0 0 380 120" focusable="false"><path pathLength={1} d="M366 70C340 20 322 104 296 52S262 96 236 40S200 100 172 48S138 92 110 44S86 78 70 52" /></svg>
              <HeroDoodle />
            </span>
            <span className="hero-line2" aria-hidden>
              Vibe code with <span className="hero-taste">taste.<svg viewBox="0 0 200 20" preserveAspectRatio="none" focusable="false"><path pathLength={1} d="M4 12C40 4 70 17 104 9S168 6 196 11" /></svg></span>
            </span>
          </h1>
          <script dangerouslySetInnerHTML={{ __html: HERO_SCRIPT }} />
        </div>
        <p className="mx-auto mt-[9cqw] max-w-[40rem] text-pretty text-[1.0625rem] leading-relaxed text-soft sm:mt-7 sm:text-[1.125rem]">
          {totals.components} animated parts your AI can&apos;t mess up. Tell Doodlino what you want, copy the prompt, and paste it into Claude, Cursor or Lovable.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <Link href="/components/" className="btn btn-main">Browse components</Link>
          <Link href="/new/" className="btn btn-plain">See what&apos;s new</Link>
        </div>
        <div className="mx-auto mt-10 max-w-[56rem] text-left">
          <FinderHome />
        </div>
      </section>

      {spotlight.length > 0 && (
        <section aria-label="Spotlight" className="mt-14 sm:mt-16">
          <Spotlight items={spotlight} />
        </section>
      )}

      {fresh.length > 0 && (
        <section aria-labelledby="new-h" className="mt-24">
          <SectionHead id="new-h" title="New components" count={totals.new} intro={`Last added ${formatDate(totals.latest)}. Hover one to watch it move.`} href="/new/" linkLabel="See all new" />
          {/* On wide screens the first card is the big one: its picture stretches to fill 2 columns and 2 rows. */}
          <Rise className="mt-7 grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
            {fresh.map((item, i) => (
              <div key={item.slug} className={i === 0 ? "min-w-0 xl:col-span-2 xl:row-span-2 xl:flex xl:[&>article]:flex-1 xl:[&>article>div:first-child]:aspect-auto xl:[&>article>div:first-child]:flex-1" : "min-w-0"}>
                <ComponentCard item={item} />
              </div>
            ))}
          </Rise>
        </section>
      )}

      <section aria-labelledby="cats-h" className="later mt-24">
        <SectionHead id="cats-h" title="Categories" count={totals.categories} noun="categories" intro="The biggest shelves in the library." href="/categories/" linkLabel="See all categories" />
        <div className="mt-7"><CategoryCloud items={cloud} /></div>
      </section>

      <section id="how-it-works" aria-labelledby="how-h" className="later mt-24">
        <SectionHead id="how-h" title="How it works" intro="3 steps. Works with Claude, Cursor, v0, Lovable, Bolt, or your own two hands." />
        <div className="mt-7"><HowItWorks /></div>
        <div className="mt-9 flex flex-wrap gap-2">
          <Link href="/components/" className="btn btn-main">Find a component</Link>
          <Link href="/guide/" className="btn btn-soft">Setup guide</Link>
        </div>
      </section>

      <section id="questions" aria-labelledby="faq-h" className="later mt-24 grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <h2 id="faq-h" className="type-head text-[1.75rem] sm:text-[2rem]">Questions</h2>
          <p className="mt-2 max-w-[22rem] text-[1.0625rem] text-soft">Short answers to the things people ask first.</p>
          <Link href="/about/" className="mt-4 inline-block text-[0.9375rem] font-semibold underline underline-offset-4">About Doodlino</Link>
        </div>
        <Faq items={FAQ} />
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
    </div>
  );
}
