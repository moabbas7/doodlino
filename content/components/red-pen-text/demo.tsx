"use client";

import RedPenText from "@/components/ui/red-pen-text";

export default function Demo() {
  return (
    <div className="grid min-h-[480px] w-full place-items-center px-6 py-14 sm:px-12">
      <RedPenText
        again="Correct it again"
        className="max-w-4xl text-4xl sm:text-6xl [&>button]:text-sm"
        parts={["We", { was: "leverage", now: "use" }, "words to", { was: "facilitate", now: "help" }, "people", { was: "impactfully", now: "today" }, "."]}
      />
    </div>
  );
}
