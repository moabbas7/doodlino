import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CodeBlock, CodeRow } from "@/components/pages/CodeRow";
import { totals } from "@/lib/data";

export const metadata: Metadata = {
  title: "Setup guide: add a component in about a minute",
  description: "Set your React project up once, then add any Doodlino component by hand or by pasting one prompt into your AI editor. Plus fixes for the usual hiccups.",
  alternates: { canonical: "/guide/" },
};

const example = `import SplitFlapText from "@/components/ui/split-flap-text";

export default function Page() {
  return <SplitFlapText words={["HELLO", "WORLD"]} hold={2400} />;
}`;

const editors = [
  { name: "Claude Code", text: "Start it in your project folder and paste the prompt. It writes the files and runs the install command for you." },
  { name: "Cursor", text: "Open your project, paste the prompt into the agent chat, then accept the files it changes." },
  { name: "v0, Lovable or Bolt", text: "Paste the prompt into the chat of a new or existing project. The component shows up in the preview next to it." },
];

const fixes: { problem: string; fix: React.ReactNode }[] = [
  {
    problem: "Cannot find module '@/lib/utils'",
    fix: <>The components use a tiny helper called <code>cn</code> that lives in that file. Run <code>npx shadcn@latest init</code> and it appears. Already there? Check that <code>@/*</code> in <code>tsconfig.json</code> points at the folder it sits in.</>,
  },
  {
    problem: "It shows up with no colours or borders",
    fix: <>Names such as <code>bg-background</code>, <code>text-foreground</code> and <code>border</code> come from the colour tokens that <code>npx shadcn@latest init</code> adds to your main stylesheet. Run it, and make sure that stylesheet is imported in your root layout.</>,
  },
  {
    problem: "Nothing moves",
    fix: <>Check your device first. With reduced motion switched on, most components stand still or only fade. That is on purpose. If it is off, check that the packages on the component&rsquo;s page are installed.</>,
  },
  {
    problem: "Next.js says a hook only works in a Client Component",
    fix: <>The files start with <code>&quot;use client&quot;</code>. Keep that line at the very top when you paste. If your page hands a function to the component, such as <code>onSelect</code>, that page needs the line too.</>,
  },
  {
    problem: "Images are not showing",
    fix: <>The demos use placeholder photos from the web, so they need a connection. If you load them through <code>next/image</code>, add the photo host to <code>next.config</code>, or swap in your own pictures. You were going to anyway.</>,
  },
];

const h2 = "type-head text-[1.5rem] sm:text-[1.75rem]";

export default function Page() {
  return (
    <div className="px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pt-7">
      <article className="prose-doodle mx-auto max-w-[720px]">
        <Breadcrumb trail={[{ label: "Home", href: "/" }, { label: "Guide" }]} />
        <h1 className="type-title mt-5 text-[2.1rem] sm:text-[2.75rem]">Add a component in about a minute</h1>
        <p className="mt-4 text-[1.0625rem]">
          Set your project up once. After that, every component is the same three moves: install what its page lists, save the file in <code>components/ui</code>, import it. Or press Copy prompt and let your AI editor do the lot.
        </p>

        <section aria-labelledby="setup" className="mt-14">
          <h2 id="setup" className={h2}>Set the project up once</h2>
          <p className="mt-3">
            The components are made for React 19 with TypeScript and Tailwind CSS v4. Next.js is the usual home, and Vite works too. Starting from scratch? This makes a Next.js project. Say yes to TypeScript and Tailwind.
          </p>
          <CodeRow code="npx create-next-app@latest my-app" />
          <p className="mt-6">
            Next, the shadcn basics. This creates the <code>cn</code> helper in <code>lib/utils.ts</code> and the colour tokens the components use, such as <code>bg-background</code> and <code>text-foreground</code>. That is why whatever you add picks up your own theme.
          </p>
          <CodeRow code="npx shadcn@latest init" />
          <p className="mt-6">
            Last, two packages. They cover {totals.twoPackages} of the {totals.components} components, and {totals.noPackages} of those need no package at all.
          </p>
          <CodeRow code="npm i motion lucide-react" />
        </section>

        <section aria-labelledby="by-hand" className="mt-14">
          <h2 id="by-hand" className={h2}>Add one by hand</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 leading-[1.7] text-soft marker:font-semibold marker:text-ink">
            <li>Open a component, say <Link href="/components/split-flap-text/" className="font-medium text-ink underline underline-offset-4 hover:no-underline">Split-Flap Text</Link>, and try it in the preview at desktop, tablet and phone size.</li>
            <li>If its page lists packages, run the install command shown there. This one needs none.</li>
            <li>Press Copy code and save it as <code>components/ui/split-flap-text.tsx</code>. The Code tab shows every file name.</li>
            <li>Import it and use it. The props table on its page lists what you can change.</li>
          </ol>
          <CodeBlock code={example} label="Example: a page that uses Split-Flap Text" />
        </section>

        <section aria-labelledby="with-ai" className="mt-14">
          <h2 id="with-ai" className={h2}>Add one with an AI editor</h2>
          <p className="mt-3">
            Copy prompt puts everything in one piece of text: every file with its path, a working example, the install command and the steps. Your editor has nothing to guess, so you get the component you saw.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {editors.map((e) => (
              <li key={e.name} className="rounded-[18px] bg-panel p-5">
                <h3 className="text-[0.9375rem] font-semibold tracking-[-0.015em] text-ink">{e.name}</h3>
                <p className="mt-1.5 text-[0.9375rem] leading-6">{e.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5">
            Want changes? Say so in the same message, for example: &ldquo;Put it at the top of the pricing page and use our brand colour.&rdquo;
          </p>
        </section>

        <section aria-labelledby="fixes" className="mt-14">
          <h2 id="fixes" className={h2}>When something looks wrong</h2>
          <dl className="mt-2">
            {fixes.map((f) => (
              <div key={f.problem} className="border-b border-line py-5 last:border-b-0">
                <dt className="font-semibold tracking-[-0.015em] text-ink">{f.problem}</dt>
                <dd className="mt-1.5 leading-[1.7] text-soft">{f.fix}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="mt-10">
          <Link href="/components/" className="btn btn-main">Browse components <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
      </article>
    </div>
  );
}
