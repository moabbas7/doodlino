"use client";

import OrbitalMilestoneTimeline from "@/components/ui/orbital-milestone-timeline";

const EVENTS = [
  { id: "research", date: "Sep 2025", title: "Research", description: "42 interviews with operations leads at mid-size logistics firms shaped the problem statement.", status: "completed" as const, progress: 100, related: ["prototype"] },
  { id: "prototype", date: "Nov 2025", title: "Prototype", description: "A clickable route planner tested with 12 dispatchers cut planning time by 37%.", status: "completed" as const, progress: 100, related: ["research", "beta"] },
  { id: "beta", date: "Feb 2026", title: "Private beta", description: "Eight customers moving 1,400 parcels a day run Relay Route in production.", status: "in-progress" as const, progress: 74, related: ["prototype", "mobile"] },
  { id: "mobile", date: "Apr 2026", title: "Driver app", description: "Offline-first iOS and Android app with live proof of delivery and turn-by-turn.", status: "in-progress" as const, progress: 41, related: ["beta", "ga"] },
  { id: "ga", date: "Jun 2026", title: "General release", description: "Self-serve signup, usage billing and a public API for carrier integrations.", status: "pending" as const, progress: 0, related: ["mobile", "eu"] },
  { id: "eu", date: "Sep 2026", title: "EU expansion", description: "Data residency in Frankfurt and localised apps in German, French and Dutch.", status: "pending" as const, progress: 0, related: ["ga"] },
];

export default function Demo() {
  return (
    <div className="w-full p-4">
      <OrbitalMilestoneTimeline title="Relay Route roadmap" events={EVENTS} defaultActiveId="beta" />
    </div>
  );
}
