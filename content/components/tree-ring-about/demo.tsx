"use client";

import TreeRingAbout from "@/components/ui/tree-ring-about";

export default function Demo() {
  return (
    <div className="grid min-h-[640px] w-full place-items-center overflow-hidden px-6 py-12 sm:px-12">
      <TreeRingAbout
        title="You can read a workshop like a tree"
        text="We build stairs. Some years we grew a lot, some years we just held on. Both are in the wood."
        years={[
          { year: 2009, title: "Two people and a van", text: "The first staircase had thirteen steps. We were paid for twelve.", growth: 6 },
          { year: 2010, title: "The rented barn", text: "No heating, wonderful light. We still miss the light.", growth: 5 },
          { year: 2011, title: "A lean one", text: "Four orders in the whole year. We learned to repair chairs.", growth: 2 },
          { year: 2012, title: "The library", text: "A public job at last: 94 steps in oak, and nobody has slipped yet.", growth: 8 },
          { year: 2014, title: "First apprentice", text: "Lena swept the floor for a week, then corrected our drawings.", growth: 7 },
          { year: 2016, title: "The fire", text: "The barn burned down on a Sunday. By Thursday five neighbours had lent us benches.", growth: 2 },
          { year: 2017, title: "A roof of our own", text: "We built the new workshop ourselves. The stairs came last, of course.", growth: 6 },
          { year: 2019, title: "Spiral number one hundred", text: "It stands in a lighthouse and took three boats to deliver.", growth: 9 },
          { year: 2020, title: "Quiet saws", text: "One person per room, windows open. We finished everything we had promised.", growth: 3 },
          { year: 2022, title: "Our own forest", text: "Eleven hectares of ash and oak. We will use it in eighty years.", growth: 7 },
          { year: 2024, title: "Lena takes over", text: "The apprentice of 2014 now runs the place, and still corrects the drawings.", growth: 8 },
          { year: 2026, title: "Twenty-three of us", text: "And a dog, who is the only one allowed to sleep under the big saw.", growth: 9 },
        ]}
      />
    </div>
  );
}
