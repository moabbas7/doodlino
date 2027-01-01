"use client";

import { AtSign, Mail, Rss, Video } from "lucide-react";
import WordmarkFooter from "@/components/ui/wordmark-footer";

export default function Demo() {
  return (
    <div className="w-full">
      <div className="grid h-24 place-items-center text-sm text-muted-foreground">Scroll down to the footer ↓</div>
      <WordmarkFooter
        brand="Shiftwell"
        tagline="Scheduling and payroll for shift teams, from the first hire to the five-hundredth."
        onSubscribe={() => new Promise((r) => setTimeout(r, 700))}
        columns={[
          { title: "Product", links: [{ label: "Scheduling", href: "#" }, { label: "Time clock", href: "#" }, { label: "Payroll", href: "#" }, { label: "Pricing", href: "#" }] },
          { title: "Company", links: [{ label: "About", href: "#" }, { label: "Careers", href: "#" }, { label: "Press", href: "#" }, { label: "Contact", href: "#" }] },
          { title: "Resources", links: [{ label: "Help centre", href: "#" }, { label: "Guides", href: "#" }, { label: "Status", href: "#" }, { label: "Privacy", href: "#" }] },
        ]}
        socials={[
          { label: "Email us", href: "#", icon: <Mail className="size-4" aria-hidden="true" /> },
          { label: "Video channel", href: "#", icon: <Video className="size-4" aria-hidden="true" /> },
          { label: "Blog feed", href: "#", icon: <Rss className="size-4" aria-hidden="true" /> },
          { label: "Social profile", href: "#", icon: <AtSign className="size-4" aria-hidden="true" /> },
        ]}
      />
    </div>
  );
}
