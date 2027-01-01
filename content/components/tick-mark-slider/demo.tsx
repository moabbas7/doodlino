"use client";

import { useState } from "react";
import TickMarkSlider from "@/components/ui/tick-mark-slider";

export default function Demo() {
  const [seats, setSeats] = useState(12);
  const [volume, setVolume] = useState(60);
  const [budget, setBudget] = useState(2500);
  const usd = (v: number) => `$${v.toLocaleString("en-US")}`;
  return (
    <div className="grid w-full max-w-md gap-8 rounded-2xl border border-border bg-card p-6">
      <TickMarkSlider label="Team seats" value={seats} onValueChange={setSeats} min={1} max={50} marks={[1, 10, 25, 50]} />
      <TickMarkSlider label="Volume" value={volume} onValueChange={setVolume} step={5} format={(v) => `${v}%`} marks={[0, 25, 50, 75, 100]} />
      <TickMarkSlider label="Monthly budget" value={budget} onValueChange={setBudget} min={500} max={10000} step={250} format={usd} marks={[500, 5000, 10000]} />
      <p className="text-sm text-muted-foreground">{seats} seats · {usd(Math.round(seats * 12))}/mo at $12 a seat</p>
    </div>
  );
}
