"use client";

import ChapterFilmstripPlayer from "@/components/ui/chapter-filmstrip-player";

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-4xl p-4 sm:p-8">
      <ChapterFilmstripPlayer
        // "Sintel" by the Blender Foundation, free to use under CC BY 3.0
        src="https://media.w3.org/2010/05/sintel/trailer.mp4"
        posterAt={29.4}
        duration={52}
        title="Sintel, the official trailer"
        subtitle="© Blender Foundation, CC BY 3.0"
        chapters={[
          { at: 0, label: "The mountain" },
          { at: 12, label: "The old man's hut" },
          { at: 18, label: "Lost in the city" },
          { at: 22, label: "The dragon returns" },
          { at: 36, label: "Across the desert" },
          { at: 41, label: "Credits" },
        ]}
        className="sm:aspect-[2.35/1]"
      />
    </div>
  );
}
