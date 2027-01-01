"use client";

import { useState } from "react";
import MentionTextarea, { type MentionPerson } from "@/components/ui/mention-textarea";

const people: MentionPerson[] = [
  { handle: "nadia", name: "Nadia Haddad", role: "Product design", avatar: "https://i.pravatar.cc/80?img=44" },
  { handle: "tom", name: "Tom Becker", role: "Front end", avatar: "https://i.pravatar.cc/80?img=13" },
  { handle: "yuki", name: "Yuki Mori", role: "Research", avatar: "https://i.pravatar.cc/80?img=26" },
  { handle: "sam", name: "Sam Okafor", role: "Support", avatar: "https://i.pravatar.cc/80?img=59" },
];

export default function Demo() {
  const [sent, setSent] = useState<string[]>([]);
  return (
    <div className="mx-auto min-h-[440px] w-full max-w-lg p-4 sm:p-8">
      <div className="mb-4 flex gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://i.pravatar.cc/80?img=26" alt="" className="size-9 rounded-full" />
        <div className="text-sm">
          <p className="font-semibold">Yuki Mori</p>
          <p className="mt-0.5 leading-relaxed">Four of six people looked for the total at the top of the page, not at the bottom.</p>
        </div>
      </div>
      {sent.map((s, i) => (
        <p key={i} className="mb-3 ml-12 whitespace-pre-wrap rounded-2xl bg-muted px-4 py-2.5 text-sm">
          {s}
        </p>
      ))}
      <MentionTextarea label="Your comment" people={people} defaultValue="Good find. @nadia can we move it up next to the title? @tom it is only a layout change." onSend={(t) => setSent((s) => [...s, t])} />
    </div>
  );
}
