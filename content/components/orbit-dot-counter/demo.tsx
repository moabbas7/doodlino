"use client";

import { Eye, MousePointerClick, Users } from "lucide-react";
import OrbitDotCounter from "@/components/ui/orbit-dot-counter";

export default function Demo() {
  return (
    <div className="grid w-full max-w-4xl gap-4 p-6 sm:grid-cols-3">
      <OrbitDotCounter label="Page views" value={128430} icon={<Eye />} hint={<><span className="font-medium text-foreground">+12.4%</span> from last week</>} />
      <OrbitDotCounter label="Visitors" value={24816} icon={<Users />} lap={7.5} hint={<><span className="font-medium text-foreground">+8.1%</span> from last week</>} />
      <OrbitDotCounter label="Click-through" value={4.7} suffix="%" format={(n) => n.toFixed(1)} icon={<MousePointerClick />} lap={9} hint="Across 18 campaigns" />
    </div>
  );
}
