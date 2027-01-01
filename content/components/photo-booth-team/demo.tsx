"use client";

import PhotoBoothTeam from "@/components/ui/photo-booth-team";

const face = (n: number) => `https://i.pravatar.cc/400?img=${n}`;

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-6 sm:p-12">
      <PhotoBoothTeam
        title="Five people and one very old photo booth"
        text="We build software for small cinemas. On Fridays we watch what they show."
        members={[
          { name: "Nora Whitlock", role: "Founder", photo: face(26), line: "I sold popcorn before I sold software." },
          { name: "Emeka Obi", role: "Engineering", photo: face(59), line: "If the projector stops, I get a call." },
          { name: "Sofie Aalto", role: "Design", photo: face(32), line: "Every ticket should be worth keeping." },
          { name: "Luca Moretti", role: "Support", photo: face(11), line: "Yes, I have tried turning it off and on." },
          { name: "Hana Sato", role: "Film nerd", photo: face(44), line: "The book was fine. The film was better." },
        ]}
      />
    </div>
  );
}
