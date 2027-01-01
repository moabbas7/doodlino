"use client";

import RotaryDialFeatures from "@/components/ui/rotary-dial-features";

/** How much of the street and how much of the music gets through, as two rows of bars. */
function Sound({ street, music }: { street: number; music: number }) {
  return (
    <div className="flex h-20 items-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: 44 }, (_, i) => {
        const a = Math.abs(Math.sin(i * 0.9) * 0.6 + Math.sin(i * 2.3) * 0.4), b = Math.abs(Math.sin(i * 0.31 + 1));
        return (
          <span key={i} className="relative flex h-full flex-1 items-center">
            <span className="absolute w-full rounded-full bg-foreground/20" style={{ height: `${Math.max(5, a * street * 100)}%` }} />
            <span className="absolute w-full rounded-full bg-[#e8502f]" style={{ height: `${Math.max(3, b * music * 78)}%` }} />
          </span>
        );
      })}
    </div>
  );
}

export default function Demo() {
  return (
    <div className="flex min-h-[560px] w-full items-center justify-center p-6 sm:p-10">
      <RotaryDialFeatures
        label="Listening mode"
        defaultIndex={1}
        features={[
          { name: "Silence", title: "Nothing but you", text: "Six microphones cancel the engine, the fan and the neighbour. No music needed.", visual: <Sound street={0.08} music={0} /> },
          { name: "Train", title: "The carriage goes quiet, the doors do not", text: "Low rumble is taken out. Announcements still come through, a little louder than before.", visual: <Sound street={0.35} music={0.8} /> },
          { name: "Street", title: "Hear the bike behind you", text: "Sound from the back is lifted and your music steps aside for half a second.", visual: <Sound street={0.75} music={0.55} /> },
          { name: "Talk", title: "Say something, and it pauses", text: "Start speaking and the music stops. It returns four seconds after the last word.", visual: <Sound street={1} music={0.12} /> },
        ]}
      />
    </div>
  );
}
