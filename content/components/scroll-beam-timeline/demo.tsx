"use client";

import ScrollBeamTimeline from "@/components/ui/scroll-beam-timeline";

function Photos({ seeds }: { seeds: string[] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {seeds.map((s) => (
        <img
          key={s}
          src={`https://picsum.photos/seed/${s}/480/300`}
          width={480}
          height={300}
          alt=""
          className="aspect-[8/5] w-full rounded-xl border object-cover"
        />
      ))}
    </div>
  );
}

export default function Demo() {
  return (
    <ScrollBeamTimeline
      eyebrow="Changelog"
      heading="How Lumen Maps grew, release by release"
      intro="Every big step since the first public build. Scroll to follow the line."
      events={[
        {
          date: "Mar 2024",
          dateTime: "2024-03",
          title: "First public build",
          description: "Offline trail maps for 40 national parks, made by three hikers and a lot of coffee.",
          content: <Photos seeds={["trail", "summit"]} />,
        },
        {
          date: "Aug 2024",
          dateTime: "2024-08",
          title: "Live weather layers",
          description: "Wind, rain and snow forecasts drawn right on the map, updated every 15 minutes.",
        },
        {
          date: "Jan 2025",
          dateTime: "2025-01",
          title: "Group trips",
          description: "Plan routes together, share gear lists and see where your friends are on the trail.",
          content: (
            <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              <li className="rounded-lg bg-muted px-3 py-2">Shared packing lists</li>
              <li className="rounded-lg bg-muted px-3 py-2">Live location for 8 people</li>
              <li className="rounded-lg bg-muted px-3 py-2">Split campsite costs</li>
              <li className="rounded-lg bg-muted px-3 py-2">Trip chat that works offline</li>
            </ul>
          ),
        },
        {
          date: "Jun 2025",
          dateTime: "2025-06",
          title: "1 million trails",
          description: "Coverage now spans 62 countries, with 180,000 photos added by the community.",
          content: <Photos seeds={["forest", "lake"]} />,
        },
      ]}
    />
  );
}
