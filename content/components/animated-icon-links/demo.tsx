"use client";

import AnimatedIconLinks, { IconLink } from "@/components/ui/animated-icon-links";
import { FileText, GitBranch, Briefcase, Mail, Mic, Rss } from "lucide-react";

export default function Demo() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8 px-5 py-10">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Release 3.4</p>
        <p className="mt-2 text-[15px] leading-relaxed text-card-foreground">
          Offline sync is now on by default. Read the <IconLink href="#guide" label="migration guide" icon={FileText} /> before
          upgrading, then check the <IconLink href="#notes" label="full release notes" /> for the 38 fixes that shipped.
        </p>
        <div className="mt-5">
          <AnimatedIconLinks />
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <p className="text-sm text-muted-foreground">Follow the team</p>
        <AnimatedIconLinks
          variant="icon"
          label="Social links"
          links={[
            { href: "#source", label: "Source repository", icon: GitBranch },
            { href: "#linkedin", label: "Company page", icon: Briefcase },
            { href: "#podcast", label: "Podcast", icon: Mic },
            { href: "#rss", label: "RSS feed", icon: Rss },
            { href: "#mail", label: "Send us an email", icon: Mail },
          ]}
          className="flex justify-center [&_ul]:justify-center"
        />
      </div>
    </div>
  );
}
