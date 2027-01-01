"use client";

import HoverExpandGallery from "@/components/ui/hover-expand-gallery";

export default function Demo() {
  return (
    <div className="w-full px-4">
      <HoverExpandGallery
        className="mx-auto"
        panels={[
          { title: "Glacier", subtitle: "Iceland", background: "linear-gradient(160deg,#a5f3fc,#0e7490 60%,#164e63)" },
          { title: "Dunes", subtitle: "Namibia", background: "linear-gradient(160deg,#fde68a,#ea580c 55%,#7c2d12)" },
          { title: "Canopy", subtitle: "Costa Rica", background: "linear-gradient(160deg,#bbf7d0,#15803d 55%,#14532d)" },
          { title: "Nebula", subtitle: "Night sky", background: "linear-gradient(160deg,#f0abfc,#7c3aed 50%,#1e1b4b)" },
          { title: "Coast", subtitle: "Portugal", background: "linear-gradient(160deg,#bae6fd,#2563eb 55%,#1e3a8a)" },
        ]}
      />
    </div>
  );
}
