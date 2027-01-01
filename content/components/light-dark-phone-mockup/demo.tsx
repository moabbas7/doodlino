"use client";

import LightDarkPhoneMockup from "@/components/ui/light-dark-phone-mockup";

const stops = [
  { name: "Harbour Square", time: "Now", state: "past" },
  { name: "Fish Market", time: "3 min", state: "next" },
  { name: "University", time: "7 min", state: "" },
  { name: "Botanic Garden", time: "11 min", state: "" },
  { name: "North Beach", time: "16 min", state: "" },
];

/** One screen of a tram app. The two themes differ only in these colours. */
function Tram({ page, card, ink, soft, line }: { page: string; card: string; ink: string; soft: string; line: string }) {
  return (
    <div className="flex h-full flex-col px-4 pb-5 pt-12" style={{ background: page, color: ink }}>
      <p className="text-sm" style={{ color: soft }}>Tram 6 to North Beach</p>
      <p className="mt-1 text-[1.7rem] font-semibold leading-tight tracking-tight">Next stop in 3 minutes</p>
      <ol className="mt-5 flex-1 rounded-3xl p-4" style={{ background: card }}>
        {stops.map((s, i) => (
          <li key={s.name} className="relative flex h-[3.1rem] items-start justify-between gap-2 pl-7 text-sm">
            {i < stops.length - 1 && <span className="absolute left-[7px] top-3 h-full w-[3px]" style={{ background: line, opacity: i ? 0.35 : 1 }} />}
            <span className="absolute left-0 top-0.5 size-[17px] rounded-full border-[4px]" style={{ borderColor: line, background: s.state === "next" ? line : card }} />
            <span className={s.state === "next" ? "font-semibold" : ""}>{s.name}</span>
            <span className="tabular-nums" style={{ color: soft }}>{s.time}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 rounded-2xl p-3.5 text-center text-sm font-semibold" style={{ background: line, color: page }}>Wake me before my stop</p>
    </div>
  );
}

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-6 sm:p-10">
      <LightDarkPhoneMockup
        light={<Tram page="#f4f6fb" card="#ffffff" ink="#10162b" soft="#5b6484" line="#2748d8" />}
        dark={<Tram page="#0c1020" card="#181e35" ink="#f2f4ff" soft="#9aa4c8" line="#9fb2ff" />}
      />
    </div>
  );
}
