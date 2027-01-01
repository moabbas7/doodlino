"use client";

import { BarChart3, Plug, Rocket, Wand2 } from "lucide-react";
import ScrollStepFeatures from "@/components/ui/scroll-step-features";

const shot = (seed: string, alt: string) => <img src={`https://picsum.photos/seed/${seed}/800/1000`} alt={alt} className="size-full object-cover" />;

export default function Demo() {
  return (
    <div className="w-full">
      <ScrollStepFeatures
        eyebrow="How it works"
        title="From first idea to live site in four steps"
        features={[
          { icon: Plug, title: "Connect your sources", description: "Link your CMS, product catalogue and analytics in a few clicks. Nothing to install.", visual: shot("dd-step-connect", "Connecting data sources") },
          { icon: Wand2, title: "Shape the pages", description: "Drag sections into place and edit copy right on the page. Every change is saved as you go.", visual: shot("dd-step-shape", "Editing a page layout") },
          { icon: BarChart3, title: "Test with real visitors", description: "Run two versions side by side and see which one turns more visits into sign-ups.", visual: shot("dd-step-test", "Comparing two page versions") },
          { icon: Rocket, title: "Ship it everywhere", description: "Publish to your domain in one click, with previews for every change before it goes live.", visual: shot("dd-step-ship", "Publishing the site") },
        ]}
      />
    </div>
  );
}
