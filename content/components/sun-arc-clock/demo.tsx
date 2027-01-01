"use client";

import SunArcClock from "@/components/ui/sun-arc-clock";

export default function Demo() {
  return (
    <div className="mx-auto grid w-full max-w-5xl gap-4 p-4 sm:p-8 md:grid-cols-3">
      <SunArcClock place="Lisbon" timeZone="Europe/Lisbon" latitude={38.72} longitude={-9.14} />
      <SunArcClock place="Karachi" timeZone="Asia/Karachi" latitude={24.86} longitude={67.01} />
      <SunArcClock place="Auckland" timeZone="Pacific/Auckland" latitude={-36.85} longitude={174.76} />
    </div>
  );
}
