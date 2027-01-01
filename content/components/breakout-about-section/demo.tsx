import { Hexagon, Leaf, Mountain, Orbit, Waves } from "lucide-react";
import BreakoutAboutSection from "@/components/ui/breakout-about-section";

const img = (s: string) => `https://picsum.photos/seed/dd-about-${s}/800/600`;

export default function Demo() {
  return (
    <div className="w-full">
      <BreakoutAboutSection
        eyebrow="About us"
        title="We build tools for teams who make things"
        story={<><p>Northwind started in 2019 as three designers tired of tools that got in the way. Today we're 48 people in four countries, still building the software we wanted back then.</p><p>We stay small on purpose, ship every week, and answer every support message ourselves.</p></>}
        images={[{ src: img("office"), alt: "The team working in a bright office" }, { src: img("sketch"), alt: "Sketches on a desk" }, { src: img("talk"), alt: "Two people talking by a window" }]}
        stats={[{ value: "48", label: "People on the team" }, { value: "12k", label: "Teams using Northwind" }, { value: "4.9", label: "Average review" }, { value: "2019", label: "Founded" }]}
        logos={[{ name: "Hexa", mark: <Hexagon className="size-5" aria-hidden="true" /> }, { name: "Greenleaf", mark: <Leaf className="size-5" aria-hidden="true" /> }, { name: "Summit", mark: <Mountain className="size-5" aria-hidden="true" /> }, { name: "Orbital", mark: <Orbit className="size-5" aria-hidden="true" /> }, { name: "Tide", mark: <Waves className="size-5" aria-hidden="true" /> }]}
      />
    </div>
  );
}
