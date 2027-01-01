"use client";

import GlassDeckVideoPlayer from "@/components/ui/glass-deck-video-player";

export default function Demo() {
  return (
    <div className="w-full px-4 py-10">
      <GlassDeckVideoPlayer
        poster="https://picsum.photos/seed/glacier/1280/720"
        title="Inside the Glacier Caves"
        subtitle="Wild Frames · Season 2, Episode 4 · 2:34"
        previewDuration={154}
      />
    </div>
  );
}
