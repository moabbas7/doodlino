"use client";

import EdgeFadeMarquee from "@/components/ui/edge-fade-marquee";

const WORDS = ["Design systems", "Motion", "Accessibility", "Dark mode", "Typography", "Charts", "Forms", "Onboarding"];
const PHOTOS = [10, 11, 12, 13, 14, 15, 16, 17];

export default function Demo() {
  return (
    <div className="grid w-full max-w-4xl gap-8 p-6">
      <EdgeFadeMarquee label="Topics" duration={26}>
        {WORDS.map((w) => (
          <span key={w} className="whitespace-nowrap text-3xl font-semibold tracking-tight sm:text-4xl">{w} <span className="text-muted-foreground">·</span></span>
        ))}
      </EdgeFadeMarquee>
      <EdgeFadeMarquee label="Recent shots" direction="right" duration={40} gap={12}>
        {PHOTOS.map((p) => (
          <img key={p} src={`https://picsum.photos/seed/dd-marquee-${p}/320/220`} alt={`Shot ${p - 9}`} width={192} height={132} className="h-32 w-48 rounded-xl object-cover" />
        ))}
      </EdgeFadeMarquee>
    </div>
  );
}
