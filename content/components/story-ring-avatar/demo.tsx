"use client";

import { useState } from "react";
import StoryRingAvatar from "@/components/ui/story-ring-avatar";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=200&q=80&auto=format&fit=crop`;

const PEOPLE = [
  { name: "Maya Thompson", src: img("1494790108377-be9c29b29330") },
  { name: "Daniel Okafor", src: img("1507003211169-0a1dd7228f2d") },
  { name: "Sofia Martins", src: img("1438761681033-6461ffad8d80") },
  { name: "Ethan Brooks", src: img("1500648767791-00dcc994a43e") },
  { name: "Lena Park", src: "https://images.unsplash.com/photo-0000000000000-broken?w=200" },
  { name: "Omar Haddad" },
];

export default function Demo() {
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [count, setCount] = useState(3);

  return (
    <div className="mx-auto grid w-full max-w-xl gap-8 p-6">
      <section className="grid gap-3">
        <h3 className="text-sm font-semibold">Stories — tap to mark as seen</h3>
        <div className="flex flex-wrap gap-4">
          {PEOPLE.map((p) => (
            <div key={p.name} className="grid justify-items-center gap-1.5">
              <StoryRingAvatar
                name={p.name}
                src={p.src}
                size="lg"
                ring={seen.has(p.name) ? "seen" : "new"}
                onClick={() => setSeen((s) => new Set(s).add(p.name))}
              />
              <span className="w-16 truncate text-center text-xs text-muted-foreground">{p.name.split(" ")[0]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <h3 className="text-sm font-semibold">Sizes, shapes and status</h3>
        <div className="flex flex-wrap items-end gap-4">
          <StoryRingAvatar name="Maya Thompson" src={PEOPLE[0].src} size="xs" status="online" />
          <StoryRingAvatar name="Daniel Okafor" src={PEOPLE[1].src} size="sm" status="away" />
          <StoryRingAvatar name="Sofia Martins" src={PEOPLE[2].src} size="md" status="busy" shape="rounded" />
          <StoryRingAvatar name="Omar Haddad" size="lg" status="offline" shape="rounded" />
          <StoryRingAvatar name="Ethan Brooks" src={PEOPLE[3].src} size="xl" status="online" count={count} onClick={() => setCount((c) => c + 1)} />
        </div>
        <p className="text-xs text-muted-foreground">Click the large avatar to bump its badge. Lena&apos;s photo link is broken, so her initials show instead.</p>
      </section>
    </div>
  );
}
