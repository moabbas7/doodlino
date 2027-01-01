"use client";

import ScribbleCircleText from "@/components/ui/scribble-circle-text";

export default function Demo() {
  return (
    <div className="mx-auto grid max-w-2xl gap-12 px-6 py-16 text-center">
      <ScribbleCircleText before="Ship the work that" highlight="actually matters" after="this week." />
      <ScribbleCircleText as="h3" className="text-2xl sm:text-3xl" before="Plans start at" highlight="$9 a month" color="#2563eb" duration={1} />
    </div>
  );
}
