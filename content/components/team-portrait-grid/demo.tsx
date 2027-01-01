"use client";

import TeamPortraitGrid from "@/components/ui/team-portrait-grid";

const M = (name: string, role: string, img: number, bio: string) => ({ name, role, photo: `https://i.pravatar.cc/480?img=${img}`, bio, socials: [{ kind: "x" as const, href: "#" }, { kind: "linkedin" as const, href: "#" }] });

export default function Demo() {
  return (
    <div className="w-full">
      <TeamPortraitGrid
        eyebrow="Our team"
        title="Small team, big ideas"
        intro="Eight people across four time zones, building tools we wish we had."
        members={[
          M("Maya Lindqvist", "Founder & CEO", 47, "Ran design at two fintechs before starting the company."),
          M("Daniel Okafor", "Head of Engineering", 12, "Ships the boring infrastructure that makes everything fast."),
          M("Sofia Marín", "Product Designer", 45, "Sketches on paper first, every single time."),
          M("Kenji Watanabe", "Developer Advocate", 33, "Writes the guides and answers every question in the forum."),
        ]}
      />
    </div>
  );
}
