"use client";

import AvatarStack from "@/components/ui/avatar-stack";

const TEAM = [
  { name: "Amara Okafor", online: true },
  { name: "Leo Brandt" },
  { name: "Sana Mirza", online: true },
  { name: "Diego Alvarez" },
  { name: "Hana Sato", online: true },
  { name: "Noah Fischer" },
  { name: "Ines Costa" },
  { name: "Omar Haddad" },
];

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-3 pt-8">
      <AvatarStack people={TEAM} max={5} />
      <p className="text-sm text-muted-foreground">Hover the stack to spread it out.</p>
    </div>
  );
}
