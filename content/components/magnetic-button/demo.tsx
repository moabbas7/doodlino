"use client";

import { ArrowRight } from "lucide-react";
import MagneticButton from "@/components/ui/magnetic-button";

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-4 p-16">
      <MagneticButton>
        Get in touch <ArrowRight className="size-4" />
      </MagneticButton>
      <p className="text-sm text-muted-foreground">Bring the cursor close to the button.</p>
    </div>
  );
}
