import { totals } from "@/lib/data";

export type FaqItem = { q: string; a: string; link?: { label: string; href: string; external?: boolean } };

export const FAQ: FaqItem[] = [
  { q: "What is Doodlino?", a: `A free library of ${totals.components} animated React components in ${totals.categories} categories. Each one has a live preview, its full code and a ready prompt for AI editors such as Claude, Cursor, v0, Lovable and Bolt.` },
  { q: "Is it really free?", a: "Yes. Every component is free and open to everyone. No paid tier, no locked extras, no catch." },
  { q: "Do I need an account?", a: "No. There is nothing to sign up for. When you save a component, the list is kept in your own browser, so it stays on your device." },
  { q: "How do I add a component to my project?", a: "Open the component, then pick one of 2 ways. Copy the code and run the install command shown next to it, or copy the prompt and paste it into your AI editor so it does the work for you.", link: { label: "Read the setup guide", href: "/guide/" } },
  { q: "How does the chat finder work, and does it keep what I type?", a: "You say what you are making and it suggests components that fit. It runs inside your browser with a small free model. What you type is not stored." },
  { q: "What do I need in my project?", a: "React 19, TypeScript and Tailwind CSS v4. The components follow the shadcn project structure and use its cn helper. Each one lists its install command, so you know what to add." },
];
