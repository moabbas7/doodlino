"use client";

import WaveVisualAudioPlayer from "@/components/ui/wave-visual-audio-player";

export default function Demo() {
  return (
    <div className="flex min-h-[520px] w-full items-center justify-center bg-gradient-to-b from-background to-muted px-4 py-12">
      <WaveVisualAudioPlayer
        title="Low Tide Signals"
        artist="Marlow & The Quiet Hours"
        cover="https://picsum.photos/seed/lowtide/400/400"
        duration={214}
        defaultVolume={0.7}
      />
    </div>
  );
}
