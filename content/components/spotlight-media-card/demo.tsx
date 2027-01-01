"use client";

import { Bookmark, Clock, Share2 } from "lucide-react";
import SpotlightMediaCard from "@/components/ui/spotlight-media-card";

const POSTS = [
  {
    eyebrow: "Engineering",
    badge: "New",
    title: "Shipping a 40 ms search index on the edge",
    description: "We rebuilt search around a tiny prefix tree that fits in one cold start. Here is what broke along the way.",
    image: "https://picsum.photos/seed/circuit/800/450",
    author: "Maya Okafor",
    avatar: 47,
    read: "8 min read",
  },
  {
    eyebrow: "Design",
    title: "A colour system that survives dark mode",
    description: "Twelve tokens, two themes and zero hard-coded hex values across 340 screens.",
    image: "https://picsum.photos/seed/palette/800/450",
    author: "Jonas Brandt",
    avatar: 12,
    read: "5 min read",
  },
  {
    eyebrow: "Product",
    title: "Why we killed our most requested feature",
    description: "1,200 upvotes, three prototypes and one hard conversation with our biggest customer.",
    image: "https://picsum.photos/seed/harbor/800/450",
    author: "Priya Raman",
    avatar: 32,
    read: "6 min read",
  },
];

function IconButton({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid size-8 place-items-center rounded-full border border-border bg-background text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </button>
  );
}

export default function Demo() {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-5 p-4 sm:grid-cols-2 sm:p-8 lg:grid-cols-3">
      {POSTS.map((p) => (
        <SpotlightMediaCard
          key={p.title}
          eyebrow={p.eyebrow}
          badge={p.badge}
          title={p.title}
          description={p.description}
          image={p.image}
          href="#"
          footer={
            <span className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://i.pravatar.cc/64?img=${p.avatar}`}
                alt=""
                width={28}
                height={28}
                className="size-7 rounded-full object-cover"
              />
              <span className="flex flex-col leading-tight">
                <span className="font-medium text-foreground">{p.author}</span>
                <span className="flex items-center gap-1 text-xs">
                  <Clock className="size-3" aria-hidden /> {p.read}
                </span>
              </span>
            </span>
          }
          actions={
            <>
              <IconButton label={`Save ${p.title}`}>
                <Bookmark className="size-3.5" />
              </IconButton>
              <IconButton label={`Share ${p.title}`}>
                <Share2 className="size-3.5" />
              </IconButton>
            </>
          }
        />
      ))}
    </div>
  );
}
