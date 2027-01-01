"use client";

import FallbackInitialsAvatar, { AvatarStack } from "@/components/ui/fallback-initials-avatar";

const TEAM = [
  { name: "Maya Lindqvist", src: "https://i.pravatar.cc/160?img=47" },
  { name: "Jonah Okafor", src: "https://i.pravatar.cc/160?img=12" },
  { name: "Priya Raman" },
  { name: "Lucas Ferreira", src: "https://i.pravatar.cc/160?img=33" },
  { name: "Elena Novak" },
  { name: "Tomás Ibarra", src: "https://i.pravatar.cc/160?img=59" },
  { name: "Hana Sato" },
];

export default function Demo() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8 p-6">
      <section className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">Sizes</h3>
        <div className="flex flex-wrap items-end gap-4">
          <FallbackInitialsAvatar name="Maya Lindqvist" src="https://i.pravatar.cc/160?img=47" size="xs" />
          <FallbackInitialsAvatar name="Maya Lindqvist" src="https://i.pravatar.cc/160?img=47" size="sm" />
          <FallbackInitialsAvatar name="Maya Lindqvist" src="https://i.pravatar.cc/160?img=47" size="md" />
          <FallbackInitialsAvatar name="Maya Lindqvist" src="https://i.pravatar.cc/160?img=47" size="lg" />
          <FallbackInitialsAvatar name="Maya Lindqvist" src="https://i.pravatar.cc/160?img=47" size="xl" />
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">Fallback initials (no image or broken link)</h3>
        <div className="flex flex-wrap items-center gap-4">
          <FallbackInitialsAvatar name="Priya Raman" size="lg" />
          <FallbackInitialsAvatar name="Elena Novak" size="lg" shape="rounded" />
          <FallbackInitialsAvatar name="Hana Sato" size="lg" shape="square" />
          <FallbackInitialsAvatar name="Owen Achebe" src="https://i.pravatar.cc/broken-link.jpg" size="lg" />
          <FallbackInitialsAvatar name="Ravi Kapoor" size="lg" fallbackTone="muted" />
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
        <div className="flex flex-wrap items-center gap-4">
          <FallbackInitialsAvatar name="Jonah Okafor" src="https://i.pravatar.cc/160?img=12" size="lg" status="online" />
          <FallbackInitialsAvatar name="Lucas Ferreira" src="https://i.pravatar.cc/160?img=33" size="lg" status="away" />
          <FallbackInitialsAvatar name="Elena Novak" size="lg" status="busy" />
          <FallbackInitialsAvatar name="Tomás Ibarra" src="https://i.pravatar.cc/160?img=59" size="lg" shape="rounded" status="offline" />
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm">
        <div className="flex items-center gap-3">
          <FallbackInitialsAvatar
            name="Maya Lindqvist"
            src="https://i.pravatar.cc/160?img=47"
            status="online"
            onClick={() => {}}
          />
          <div>
            <p className="text-sm font-semibold">Maya Lindqvist</p>
            <p className="text-xs text-muted-foreground">Design lead, Northwind</p>
          </div>
        </div>
        <AvatarStack people={TEAM} size="sm" max={4} />
      </section>
    </div>
  );
}
