"use client";

import DinnerServiceDashboard, { type DiningTable, type KitchenTicket } from "@/components/ui/dinner-service-dashboard";

const tables: DiningTable[] = [
  { id: "1", x: 22, y: 18, seats: 2, round: true, state: "eating", guest: "Two walk-ins", time: "since 19:05", bill: 48.5 },
  { id: "2", x: 40, y: 18, seats: 2, round: true, state: "booked", guest: "Marchetti", time: "from 20:30" },
  { id: "3", x: 58, y: 18, seats: 2, round: true, state: "free" },
  { id: "4", x: 82, y: 18, seats: 4, state: "waiting", guest: "Okafor, party of four", time: "since 19:20", bill: 96 },
  { id: "5", x: 34, y: 50, seats: 4, state: "paying", guest: "Lindqvist, party of three", time: "since 18:15", bill: 134.2 },
  { id: "6", x: 60, y: 50, seats: 4, state: "eating", guest: "Birthday, party of four", time: "since 18:40", bill: 171 },
  { id: "7", x: 85, y: 52, seats: 4, round: true, state: "waiting", guest: "Haddad, party of three", time: "since 19:35", bill: 62.4 },
  { id: "8", x: 34, y: 83, seats: 6, state: "waiting", guest: "The rowing club, six", time: "since 19:15", bill: 228 },
  { id: "9", x: 74, y: 83, seats: 6, state: "booked", guest: "Novak, party of five", time: "from 20:00" },
];
const tickets: KitchenTicket[] = [
  { id: "a", table: "8", minutes: 24, dishes: [{ name: "3 mussels in cider", done: true }, { name: "2 lamb shoulder" }, { name: "1 celeriac steak" }] },
  { id: "b", table: "4", minutes: 16, dishes: [{ name: "2 sea bream" }, { name: "2 mushroom pie" }] },
  { id: "c", table: "7", minutes: 6, dishes: [{ name: "1 onion soup" }, { name: "2 crab toast" }] },
];

export default function Demo() {
  return (
    <DinnerServiceDashboard
      place="Bistro Marlo"
      evening="Friday evening, 19:41"
      tables={tables}
      tickets={tickets}
      covers={[
        { time: "18:00", guests: 7 },
        { time: "18:30", guests: 12 },
        { time: "19:00", guests: 19 },
        { time: "19:30", guests: 24, now: true },
        { time: "20:00", guests: 31 },
        { time: "20:30", guests: 28 },
        { time: "21:00", guests: 14 },
      ]}
    />
  );
}
