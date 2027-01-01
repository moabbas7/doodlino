"use client";

import AuroraSplitSignIn from "@/components/ui/aurora-split-sign-in";

export default function Demo() {
  return (
    <AuroraSplitSignIn
      brand="Orbitly"
      heading="Sign in to Orbitly"
      subheading="Your roadmap, sprint board and release notes are waiting."
      quote="Orbitly replaced three tools for us. Our release cadence went from monthly to weekly without anyone working late."
      quoteAuthor="Marcus Lindqvist"
      quoteRole="Engineering Lead, Paperplane"
      quoteAvatar="https://i.pravatar.cc/96?img=12"
      onSubmit={async ({ password }) => {
        await new Promise((r) => setTimeout(r, 1300));
        if (password === "password123") throw new Error("That password is incorrect. Try again or reset it.");
      }}
    />
  );
}
