import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Copy, Eye, MessageCircle, ShieldCheck } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { totals } from "@/lib/data";

export const metadata: Metadata = {
  title: "About",
  description: `Doodlino is a free library of ${totals.components} animated React components in ${totals.categories} categories. Say what you want, watch it live, copy the code or the prompt. No account.`,
  alternates: { canonical: "/about/" },
};

const stats = [
  { value: String(totals.components), label: "components" },
  { value: String(totals.categories), label: "categories" },
  { value: "Free", label: "code and prompts" },
];

const steps = [
  { icon: MessageCircle, title: "Tell it what you want", text: "Type it like you would say it: “a pricing table with a toggle”. Ask Doodlino picks the closest matches. Or just browse." },
  { icon: Eye, title: "Watch it live", text: "Every component runs right on its page. Try it at desktop, tablet and phone size before you take it." },
  { icon: Copy, title: "Copy code or prompt", text: "Copy code gives you the source. Copy prompt gives your AI editor every file, the install command and the steps." },
  { icon: ShieldCheck, title: "No account, nothing stored", text: "No sign-up and no key. Your saved list and your chat stay in your own browser." },
];

const link = "font-medium text-ink underline underline-offset-4 hover:no-underline";
const h2 = "type-head text-[1.5rem] sm:text-[1.75rem]";

export default function Page() {
  return (
    <div className="px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pt-7">
      <article className="prose-doodle mx-auto max-w-[850px]">
        <Breadcrumb trail={[{ label: "Home", href: "/" }, { label: "About" }]} />
        <h1 className="type-title mt-5 max-w-[16ch] text-[2.1rem] sm:text-[3rem]">Doodlino finds the component. You ship it.</h1>
        <p className="mt-5 text-[1.0625rem]">
          <strong className="font-semibold text-ink">Doodlino</strong> is a free library of {totals.components} animated React components in {totals.categories} categories, made for React 19 with TypeScript and Tailwind CSS v4. Heroes, pricing tables, buttons, backgrounds, loaders and plenty of things you did not know you wanted.
        </p>
        <p className="mt-4 text-[1.0625rem]">
          It is built for one job: getting a good-looking piece of interface into your project fast. Say what you need, see it move, then copy the code, or copy one prompt for Claude Code, Cursor, v0, Lovable or Bolt.
        </p>

        <dl className="mt-9 grid grid-cols-3 overflow-hidden rounded-[18px] bg-panel">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse items-center border-l border-line px-2 py-6 text-center first:border-l-0 sm:py-7">
              <dt className="mt-1 text-[0.8125rem] text-soft sm:text-[0.9375rem]">{s.label}</dt>
              <dd className="type-title text-[1.6rem] tabular-nums text-ink sm:text-[2.1rem]">{s.value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="how" className="mt-14">
          <h2 id="how" className={h2}>How Doodlino works</h2>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {steps.map((s) => (
              <li key={s.title} className="rounded-[18px] bg-panel p-5">
                <s.icon className="size-5 text-ink" aria-hidden />
                <h3 className="mt-3 font-semibold tracking-[-0.015em] text-ink">{s.title}</h3>
                <p className="mt-1.5 text-[0.9375rem] leading-6">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5">
            New to this? The <Link href="/guide/" className={link}>setup guide</Link> gets a project ready in about a minute.
          </p>
        </section>

        <section aria-labelledby="good" className="mt-14">
          <h2 id="good" className={h2}>Good to know</h2>
          <ul className="mt-4 list-disc space-y-2.5 pl-5 leading-[1.7] text-soft marker:text-ink">
            <li>Everything is free and open to everyone.</li>
            <li>There are no accounts. Nothing to sign up for.</li>
            <li>Components you save are kept in your own browser, on your device.</li>
            <li>The chat runs in your browser too, with a small free model and tags. It needs no key and does not store what you type.</li>
            <li>Most components respect your device&rsquo;s reduced-motion setting. Then they stand still or only fade.</li>
          </ul>
        </section>

        <div className="mt-12 flex flex-col items-start gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p><strong className="font-semibold text-ink">Go on, have a look.</strong> Every component is live, so try it before you copy it.</p>
          <Link href="/components/" className="btn btn-main shrink-0">Browse components <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
      </article>
    </div>
  );
}
