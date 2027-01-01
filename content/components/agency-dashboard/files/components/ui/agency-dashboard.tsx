"use client";

import * as React from "react";
import {
  ArrowUpDown,
  Bell,
  Bot,
  Bus,
  Car,
  Check,
  Clock,
  Hotel,
  MapPin,
  Send,
  Sparkles,
  Star,
  X,
  Building2,
  Calendar,
  CalendarClock,
  ChevronDown,
  CircleCheck,
  CreditCard,
  FileText,
  LayoutGrid,
  MessageCircle,
  MoreHorizontal,
  Package,
  Plus,
  ReceiptText,
  Search,
  SlidersHorizontal,
  Ticket,
  TrendingUp,
  Truck,
  User,
  Users,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ───────────────────────────── palette ───────────────────────────── */
const C = {
  forest: "#075E4B",
  forestMid: "#358675",
  forestDark: "#032D21",
  lime: "#AFE32C",
  mint: "#22C99B",
  paleMint: "#EDF7F2",
  ink: "#111714",
  sub: "#7C8188",
  line: "#E9EDEA",
};

/* ───────────────────────────── data ───────────────────────────── */
type Period = "year" | "quarter";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const SERIES: Record<Period, { tours: number[]; transfers: number[]; target: number[] }> = {
  year: {
    tours: [0, 0, 0, 40, 120, 180, 260, 140, 20, 0, 0, 0],
    transfers: [0, 0, 0, 45, 135, 160, 245, 110, 25, 0, 0, 0],
    target: [60, 110, 70, 230, 360, 470, 580, 310, 140, 80, 110, 90],
  },
  quarter: {
    tours: [0, 0, 0, 0, 0, 0, 0, 0, 0, 30, 95, 120],
    transfers: [0, 0, 0, 0, 0, 0, 0, 0, 0, 20, 70, 110],
    target: [0, 0, 0, 0, 0, 0, 0, 0, 0, 120, 220, 260],
  },
};

const TOTALS: Record<Period, { bookings: number; travelers: number; partners: number; tours: number }> = {
  year: { bookings: 1643, travelers: 6577, partners: 98, tours: 838 },
  quarter: { bookings: 445, travelers: 1802, partners: 41, tours: 245 },
};

type Status = "Paid" | "Pending" | "Partial" | "Refunded";
interface Payment {
  id: string;
  traveler: string;
  booking: string;
  date: string;
  method: string;
  amount: number;
  status: Status;
}

const PAYMENTS: Payment[] = [
  { id: "BK-2041", traveler: "Aalishan Travels", booking: "Langkawi island tour · 4 pax", date: "2026-10-02", method: "Bank transfer", amount: 4280, status: "Paid" },
  { id: "BK-2040", traveler: "Deluxe Holidays", booking: "KL airport transfer · 6 pax", date: "2026-10-01", method: "Card", amount: 640, status: "Pending" },
  { id: "BK-2039", traveler: "Holiday Makers", booking: "Genting day trip · 12 pax", date: "2026-09-30", method: "Bank transfer", amount: 2150, status: "Partial" },
  { id: "BK-2038", traveler: "Sara Malik", booking: "Penang hotel · 3 nights", date: "2026-09-29", method: "Card", amount: 910, status: "Paid" },
  { id: "BK-2037", traveler: "Nordic Travels", booking: "Cameron Highlands tour", date: "2026-09-28", method: "Cash", amount: 380, status: "Refunded" },
  { id: "BK-2036", traveler: "Aalishan Travels", booking: "Malacca heritage walk", date: "2026-09-27", method: "Bank transfer", amount: 1270, status: "Paid" },
];

const STATUS_STYLE: Record<Status, string> = {
  Paid: "bg-[#EDF7F2] text-[#075E4B]",
  Pending: "bg-amber-50 text-amber-700",
  Partial: "bg-[#F0F7D9] text-[#4d6b00]",
  Refunded: "bg-slate-100 text-slate-500",
};

type ViewId = "dashboard" | "bookings" | "payments" | "conversations" | "packages" | "hotels" | "rates" | "transport" | "tasks" | "ai";

const NAV: { id: ViewId; icon: React.ElementType; label: string }[] = [
  { id: "dashboard", icon: LayoutGrid, label: "Dashboard" },
  { id: "bookings", icon: ReceiptText, label: "Bookings" },
  { id: "payments", icon: CreditCard, label: "Payments" },
  { id: "conversations", icon: MessageCircle, label: "Conversations" },
  { id: "packages", icon: Package, label: "Packages" },
  { id: "hotels", icon: Building2, label: "Hotels" },
  { id: "rates", icon: FileText, label: "Supplier Rates" },
  { id: "transport", icon: Truck, label: "Transportation" },
  { id: "tasks", icon: CircleCheck, label: "Tasks / Approvals" },
];

const TITLES: Record<ViewId, [string, string]> = {
  dashboard: ["Dashboard", "Track bookings, payments, and agency performance."],
  bookings: ["Bookings", "Every trip on the books. Confirm, cancel or add a new one."],
  payments: ["Payments", "Collections, open balances and refunds."],
  conversations: ["Conversations", "WhatsApp chats with partners. The AI agent helps you answer."],
  packages: ["Packages", "Tours and bundles you sell. Pause one to hide it from partners."],
  hotels: ["Hotels", "Partner hotels, live room counts and contract rates."],
  rates: ["Supplier Rates", "Cost and sell price per service. Margins update as you type."],
  transport: ["Transportation", "Your fleet and who is driving today."],
  tasks: ["Tasks / Approvals", "Discounts, refunds and changes waiting for a decision."],
  ai: ["AI Agent Settings", "How the WhatsApp agent answers when you are busy."],
};

type BStatus = "Confirmed" | "Pending" | "Cancelled";
interface Booking {
  id: string;
  client: string;
  trip: string;
  pax: number;
  date: string;
  value: number;
  status: BStatus;
}
const SEED_BOOKINGS: Booking[] = [
  { id: "BK-2041", client: "Aalishan Travels", trip: "Langkawi island tour", pax: 4, date: "2026-10-12", value: 4280, status: "Confirmed" },
  { id: "BK-2040", client: "Deluxe Holidays", trip: "KL airport transfer", pax: 6, date: "2026-10-14", value: 640, status: "Pending" },
  { id: "BK-2039", client: "Holiday Makers", trip: "Genting day trip", pax: 12, date: "2026-10-15", value: 2150, status: "Confirmed" },
  { id: "BK-2038", client: "Sara Malik", trip: "Penang hotel, 3 nights", pax: 3, date: "2026-10-18", value: 910, status: "Confirmed" },
  { id: "BK-2037", client: "Nordic Travels", trip: "Cameron Highlands tour", pax: 2, date: "2026-10-20", value: 380, status: "Cancelled" },
  { id: "BK-2036", client: "Aalishan Travels", trip: "Malacca heritage walk", pax: 8, date: "2026-10-22", value: 1270, status: "Pending" },
  { id: "BK-2035", client: "Baltic Tours", trip: "Langkawi island tour", pax: 5, date: "2026-10-25", value: 3350, status: "Confirmed" },
  { id: "BK-2034", client: "Scandi Voyages", trip: "Genting day trip", pax: 9, date: "2026-10-28", value: 1610, status: "Pending" },
];
const B_STYLE: Record<BStatus, string> = {
  Confirmed: "bg-[#EDF7F2] text-[#075E4B]",
  Pending: "bg-amber-50 text-amber-700",
  Cancelled: "bg-slate-100 text-slate-500",
};

interface Msg {
  from: "them" | "ai" | "me";
  text: string;
  at: string;
}
interface Thread {
  id: string;
  name: string;
  unread: number;
  msgs: Msg[];
}
const SEED_THREADS: Thread[] = [
  {
    id: "t1",
    name: "Nordic Travels",
    unread: 2,
    msgs: [
      { from: "them", text: "Hi! Do you have space on the Langkawi island tour on the 12th? We are 4 adults.", at: "09:58" },
      { from: "ai", text: "Yes, 6 seats are left on the 12th. The price is $1,070 per person with hotel pickup.", at: "09:58" },
      { from: "them", text: "Great, can you hold 4 seats until tomorrow?", at: "10:03" },
    ],
  },
  {
    id: "t2",
    name: "Baltic Tours",
    unread: 0,
    msgs: [
      { from: "them", text: "We land at KLIA at 06:40 on Friday, 4 guests.", at: "09:30" },
      { from: "ai", text: "Confirmed! A Starex van and driver Hafiz will wait at Gate 3 with a name board.", at: "09:41" },
    ],
  },
  {
    id: "t3",
    name: "Scandi Voyages",
    unread: 1,
    msgs: [{ from: "them", text: "Could we get two connecting rooms in Genting for the 28th?", at: "Yesterday" }],
  },
  {
    id: "t4",
    name: "Deluxe Holidays",
    unread: 0,
    msgs: [
      { from: "them", text: "Payment for BK-2040 goes out today.", at: "Mon" },
      { from: "me", text: "Thank you, we will send the receipt once it lands.", at: "Mon" },
    ],
  },
];

interface Pkg {
  id: string;
  name: string;
  days: number;
  price: number;
  sold: number;
  seats: number;
  active: boolean;
  tint: string;
}
const SEED_PACKAGES: Pkg[] = [
  { id: "p1", name: "Langkawi island tour", days: 3, price: 1070, sold: 34, seats: 40, active: true, tint: "#075E4B" },
  { id: "p2", name: "Genting day trip", days: 1, price: 180, sold: 52, seats: 60, active: true, tint: "#358675" },
  { id: "p3", name: "Cameron Highlands tour", days: 2, price: 190, sold: 11, seats: 30, active: true, tint: "#22C99B" },
  { id: "p4", name: "Malacca heritage walk", days: 1, price: 160, sold: 18, seats: 24, active: false, tint: "#4d6b00" },
  { id: "p5", name: "Penang food trail", days: 2, price: 240, sold: 9, seats: 20, active: true, tint: "#032D21" },
  { id: "p6", name: "KL city lights", days: 1, price: 95, sold: 27, seats: 30, active: true, tint: "#0a7a60" },
];

interface HotelRow {
  id: string;
  name: string;
  city: string;
  stars: number;
  rooms: number;
  rate: number;
}
const SEED_HOTELS: HotelRow[] = [
  { id: "h1", name: "The Andaman", city: "Langkawi", stars: 5, rooms: 6, rate: 310 },
  { id: "h2", name: "Meritus Pelangi", city: "Langkawi", stars: 4, rooms: 11, rate: 175 },
  { id: "h3", name: "Resorts World", city: "Genting", stars: 4, rooms: 3, rate: 140 },
  { id: "h4", name: "Eastern & Oriental", city: "Penang", stars: 5, rooms: 2, rate: 260 },
  { id: "h5", name: "Majestic Hotel", city: "Kuala Lumpur", stars: 5, rooms: 8, rate: 220 },
  { id: "h6", name: "Casa del Rio", city: "Malacca", stars: 4, rooms: 0, rate: 150 },
];

interface Rate {
  id: string;
  supplier: string;
  service: string;
  cost: number;
  sell: number;
}
const SEED_RATES: Rate[] = [
  { id: "r1", supplier: "Island Hop Co.", service: "Langkawi tour, per pax", cost: 780, sell: 1070 },
  { id: "r2", supplier: "Hafiz Transport", service: "KLIA transfer, van", cost: 70, sell: 110 },
  { id: "r3", supplier: "Highland Treks", service: "Cameron tour, per pax", cost: 150, sell: 190 },
  { id: "r4", supplier: "Genting Skyway", service: "Cable car + entry", cost: 120, sell: 180 },
  { id: "r5", supplier: "Penang Eats", service: "Food trail guide", cost: 210, sell: 240 },
];

type VStatus = "Available" | "On trip" | "Service";
interface Vehicle {
  id: string;
  name: string;
  plate: string;
  seats: number;
  driver: string;
  status: VStatus;
}
const SEED_FLEET: Vehicle[] = [
  { id: "v1", name: "Hyundai Starex", plate: "WVX 4412", seats: 10, driver: "Hafiz", status: "On trip" },
  { id: "v2", name: "Toyota Alphard", plate: "BMK 208", seats: 6, driver: "Daniel", status: "Available" },
  { id: "v3", name: "Coaster bus", plate: "JQA 9031", seats: 26, driver: "Ravi", status: "Available" },
  { id: "v4", name: "Toyota Innova", plate: "PJL 771", seats: 7, driver: "Aiman", status: "Service" },
];
const V_STYLE: Record<VStatus, string> = {
  Available: "bg-[#EDF7F2] text-[#075E4B]",
  "On trip": "bg-[#F0F7D9] text-[#4d6b00]",
  Service: "bg-slate-100 text-slate-500",
};

type TStatus = "Waiting" | "Approved" | "Rejected";
interface Task {
  id: string;
  title: string;
  who: string;
  amount?: number;
  status: TStatus;
}
const SEED_TASKS: Task[] = [
  { id: "k1", title: "10% group discount for Holiday Makers", who: "Requested by Aiman", amount: 215, status: "Waiting" },
  { id: "k2", title: "Refund BK-2037, Cameron Highlands", who: "Requested by Nordic Travels", amount: 380, status: "Waiting" },
  { id: "k3", title: "Move BK-2039 to 16 October", who: "Requested by Holiday Makers", status: "Waiting" },
  { id: "k4", title: "New supplier: Penang Eats", who: "Added by Safwan", status: "Approved" },
];


const money = (n: number) => `$${n.toLocaleString("en-US")}`;

/* ─────────────────────────── pieces ─────────────────────────── */

function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn("rounded-[22px] border border-[#E9EDEA] bg-white p-6", className)}>{children}</section>;
}

function Chip({ icon: Icon, label, value, dark }: { icon: React.ElementType; label: string; value: string | number; dark?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded-full px-3 text-[13px] font-medium",
        dark ? "bg-white/10 text-white" : "bg-[#F6F7F5] text-[#111714]",
      )}
    >
      <Icon className="size-3.5" />
      {label}
      <span className={dark ? "text-[#AFE32C]" : "text-[#22C99B]"}>{value}</span>
    </span>
  );
}

function DotHistogram() {
  const cols = [1, 1, 1, 2, 3, 5, 4, 2, 1, 1, 1];
  return (
    <div className="flex items-end gap-1" aria-hidden>
      {cols.map((h, i) => (
        <div key={i} className="flex flex-col-reverse gap-1">
          {Array.from({ length: h }).map((_, j) => (
            <span
              key={j}
              className="size-2.5 rounded-[3px]"
              style={{ background: j === 0 ? (i > 2 && i < 8 ? C.mint : "#cfd6d1") : i > 3 && i < 7 ? "#9ee7cf" : "#d9f3e9", opacity: j === 0 && (i < 3 || i > 7) ? 0.6 : 1 }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────── views ─────────────────────────── */

function Overview({ payments, onOpenPayments, onOpenRates }: { payments: Payment[]; onOpenPayments: () => void; onOpenRates: () => void }) {
  const [period, setPeriod] = React.useState<Period>("year");
  const [hover, setHover] = React.useState<number | null>(null);
  const [status, setStatus] = React.useState<"All" | Status>("All");
  const [sortDesc, setSortDesc] = React.useState(true);
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const id = window.setTimeout(() => setOn(true), 80);
    return () => window.clearTimeout(id);
  }, []);

  const s = SERIES[period];
  const t = TOTALS[period];
  const max = Math.max(...s.target, 1);
  const tourPct = Math.round((t.tours / t.bookings) * 100);
  const rows = payments
    .filter((p) => status === "All" || p.status === status)
    .slice()
    .sort((a, b) => (sortDesc ? b.amount - a.amount : a.amount - b.amount));

  return (
    <>
      {/* KPI row */}
      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        <section
          className="relative overflow-hidden rounded-[22px] p-6 text-white"
          style={{ background: `linear-gradient(135deg, ${C.forest} 0%, #0a7a60 55%, ${C.forest} 100%)` }}
        >
          <div className="flex items-start justify-between">
            <p className="font-semibold">Total Bookings</p>
            <label className="relative">
              <span className="sr-only">Period</span>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as Period)}
                className="cursor-pointer appearance-none bg-transparent pr-6 text-sm font-medium outline-none [&>option]:text-black"
              >
                <option value="year">This year</option>
                <option value="quarter">This quarter</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2" />
            </label>
          </div>
          <p className="mt-5 text-sm text-[#AFE32C]">Confirmed bookings in this period</p>
          <p className="mt-1 text-6xl font-semibold tracking-tight tabular-nums">{t.bookings.toLocaleString("en-US")}</p>
          <div className="mt-5 flex flex-col items-start gap-2">
            <Chip icon={Ticket} label="Departing this month" value="+0" dark />
            <Chip icon={Calendar} label="Next 30 days" value="0" dark />
          </div>
        </section>

        <Panel>
          <div className="flex justify-between">
            <p className="font-medium">Travelers</p>
            <span className="text-sm font-medium">2026</span>
          </div>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-sm text-[#7C8188]">Guests travelling in total</p>
              <p className="text-[42px] leading-tight font-semibold tracking-tight tabular-nums">{t.travelers.toLocaleString("en-US")}</p>
            </div>
            <DotHistogram />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Chip icon={User} label="Per booking" value={4} />
            <Chip icon={Zap} label="Biggest group" value={25} />
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              ["Aalishan", 385],
              ["Deluxe Holidays", 206],
              ["Holiday Makers", 88],
            ].map(([name, v]) => (
              <div key={name} className="border-l-2 border-[#075E4B] pl-3">
                <p className="truncate text-xs text-[#7C8188]">{name}</p>
                <p className="text-lg font-semibold">{v}</p>
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <p className="text-[42px] leading-none font-semibold tracking-tight tabular-nums">{t.partners}</p>
          <p className="mt-1 text-sm text-[#7C8188]">Agents who sent you bookings</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Chip icon={Ticket} label="Avg per partner" value={15} />
            <Chip icon={Zap} label="One-time partners" value={2} />
          </div>
          <div className="mt-5 flex justify-between text-xs text-[#7C8188]">
            <span>0</span>
            <span>50</span>
            <span>100</span>
          </div>
          <div className="mt-1.5 flex h-12 gap-[3px]" role="img" aria-label={`${t.partners} of 100 partner capacity`}>
            {Array.from({ length: 40 }).map((_, i) => (
              <span
                key={i}
                className="flex-1 rounded-[4px] transition-colors duration-500"
                style={{ background: on && i < Math.round(t.partners * 0.23) ? C.lime : "#EEF3DD", transitionDelay: `${i * 18}ms` }}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs">
            <span className="text-[#7C8188]">2026</span>
            <span className="font-medium">
              Top 5 partners: 51.3% <Zap className="inline size-3 text-[#22C99B]" />
            </span>
          </div>
        </Panel>
      </div>

      {/* chart row */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.75fr_1fr]">
        <Panel>
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="font-medium">Bookings & Collections</h2>
            <div className="ml-auto flex flex-wrap items-center gap-4 text-sm text-[#7C8188]">
              <span className="flex items-center gap-1.5"><span className="size-3 rounded-[3px]" style={{ background: C.forestMid }} />Tours & hotels</span>
              <span className="flex items-center gap-1.5"><span className="size-3 rounded-[3px]" style={{ background: C.lime }} />Transfers</span>
              <span className="flex items-center gap-1.5"><span className="size-3 rounded-[3px] border border-[#E9EDEA] bg-[#EDF7F2]" />Space</span>
              <span className="flex items-center gap-1 font-medium text-[#111714]">Monthly <ChevronDown className="size-4" /></span>
            </div>
          </div>
          <div className="relative mt-6 flex h-[300px] items-end gap-1.5 sm:gap-2">
            {MONTHS.map((m, i) => {
              const total = s.target[i];
              const tours = s.tours[i];
              const tr = s.transfers[i];
              return (
                <div
                  key={m}
                  className="relative flex h-full flex-1 flex-col justify-end"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                >
                  {hover === i && (
                    <div
                      className="absolute left-1/2 z-10 -translate-x-1/2 -translate-y-full rounded-xl px-3 py-2 text-xs whitespace-nowrap text-white shadow-xl"
                      style={{ background: C.forestDark, bottom: `${(total / max) * 100}%` }}
                    >
                      <p className="font-semibold">{m} 2026</p>
                      <p className="mt-0.5 text-white/80">Tours {tours} · Transfers {tr}</p>
                    </div>
                  )}
                  <div
                    className="flex w-full flex-col justify-end gap-1 overflow-hidden rounded-[10px] transition-[height] duration-700"
                    style={{
                      height: on ? `${(total / max) * 100}%` : "0%",
                      transitionDelay: `${i * 40}ms`,
                      backgroundImage: "repeating-linear-gradient(135deg, #EDF7F2 0 6px, #dff1e8 6px 9px)",
                    }}
                  >
                    {tours > 0 && (
                      <div
                        className={cn("w-full rounded-[10px] transition-[filter]", hover === i && "brightness-110")}
                        style={{ height: `${(tours / total) * 100}%`, background: C.forestMid }}
                      />
                    )}
                    {tr > 0 && (
                      <div
                        className={cn("w-full rounded-[10px] transition-[filter]", hover === i && "brightness-105")}
                        style={{ height: `${(tr / total) * 100}%`, background: C.lime }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex gap-1.5 text-center text-xs text-[#7C8188] sm:gap-2">
            {MONTHS.map((m) => (
              <span key={m} className="flex-1">{m}</span>
            ))}
          </div>
        </Panel>

        <Panel className="flex flex-col">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Service Mix</h2>
            <button type="button" className="text-sm font-medium hover:underline" onClick={onOpenRates}>Supplier rates →</button>
          </div>
          <div className="mt-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-7xl leading-none font-medium tracking-tighter tabular-nums">
                {tourPct}
                <span className="ml-1 text-3xl text-[#7C8188]">%</span>
              </p>
              <span className="mt-4 inline-flex">
                <Chip icon={TrendingUp} label="Top service" value={t.tours} />
              </span>
            </div>
            <p className="max-w-[190px] text-sm leading-relaxed">
              Tours & packages lead the way—
              <span className="text-[#7C8188]"> {t.tours} of {t.bookings.toLocaleString("en-US")} bookings in 2026.</span>
            </p>
          </div>
          <div className="mt-auto grid grid-cols-3 items-end gap-2 pt-6">
            {[
              { pct: tourPct, label: "Tours", bg: C.forestMid, fg: "white", h: 130 },
              { pct: 100 - tourPct, label: "Transfers", bg: C.lime, fg: C.ink, h: 128 },
              { pct: 0, label: "Hotels", bg: C.mint, fg: "white", h: 84 },
            ].map((b) => (
              <div key={b.label} className="overflow-hidden rounded-2xl" style={{ backgroundImage: "repeating-linear-gradient(135deg, #EDF7F2 0 6px, #dff1e8 6px 9px)" }}>
                <div className="mx-3 mt-3 h-2 rounded-full" style={{ background: b.bg, opacity: 0.85 }} />
                <div className="mt-6 rounded-2xl p-3.5 transition-[height] duration-700" style={{ background: b.bg, color: b.fg, height: on ? b.h : 0 }}>
                  <p className="text-2xl font-medium">
                    {b.pct}
                    <span className="text-sm">%</span>
                  </p>
                  <p className="text-sm opacity-90">{b.label}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* payments table */}
      <Panel className="mt-5 p-0">
        <div className="flex flex-wrap items-center gap-3 p-6 pb-4">
          <h2 className="font-medium">Recent Payments</h2>
          <div className="ml-auto flex items-center gap-2">
            <label className="relative">
              <span className="sr-only">Filter by status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "All" | Status)}
                className="h-9 cursor-pointer appearance-none rounded-full border border-[#E9EDEA] bg-white pr-9 pl-4 text-sm outline-none"
              >
                {["All", "Paid", "Pending", "Partial", "Refunded"].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-[#7C8188]" />
            </label>
            <button type="button" onClick={onOpenPayments} aria-label="Open all payments" className="flex size-9 items-center justify-center rounded-full border border-[#E9EDEA]">
              <SlidersHorizontal className="size-4" />
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-y border-[#E9EDEA] bg-[#F6F7F5] text-left text-xs text-[#7C8188]">
                <th className="px-6 py-3 font-medium">Traveler / Booking</th>
                <th className="px-3 py-3 font-medium">Date</th>
                <th className="px-3 py-3 font-medium">Payment Method</th>
                <th className="px-3 py-3 font-medium">
                  <button type="button" onClick={() => setSortDesc((v) => !v)} className="inline-flex items-center gap-1 hover:text-[#111714]">
                    Amount <ArrowUpDown className="size-3" />
                  </button>
                </th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-6 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="border-b border-[#E9EDEA] last:border-0 hover:bg-[#F6F7F5]/60">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#EDF7F2] text-xs font-bold text-[#075E4B]">
                        {p.traveler.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium">{p.traveler}</p>
                        <p className="truncate text-xs text-[#7C8188]">{p.id} · {p.booking}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 text-[#7C8188]">
                    <span className="inline-flex items-center gap-1.5"><CalendarClock className="size-3.5" />{p.date}</span>
                  </td>
                  <td className="px-3 py-3.5">{p.method}</td>
                  <td className="px-3 py-3.5 font-semibold tabular-nums">{money(p.amount)}</td>
                  <td className="px-3 py-3.5">
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", STATUS_STYLE[p.status])}>{p.status}</span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button type="button" onClick={onOpenPayments} aria-label={`Open ${p.id} in Payments`} className="inline-flex size-8 items-center justify-center rounded-full hover:bg-[#F6F7F5]">
                      <MoreHorizontal className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#7C8188]">
                    <Users className="mx-auto mb-2 size-5" /> No payments with this status yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-full bg-[#F6F7F5] p-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
          className={cn(
            "h-8 rounded-full px-3.5 text-[13px] font-medium transition-colors",
            value === o ? "bg-white text-[#111714] shadow-sm" : "text-[#7C8188] hover:text-[#111714]",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-2xl border border-dashed border-[#E9EDEA] px-6 py-10 text-center text-sm text-[#7C8188]">{text}</p>;
}

function Switch({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", on ? "bg-[#075E4B]" : "bg-[#D5DAD6]")}
    >
      <span className={cn("absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform", on && "translate-x-5")} />
    </button>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
}

function BookingsView({
  bookings,
  setBookings,
  query,
  setQuery,
  onNew,
  toast,
}: {
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  query: string;
  setQuery: (q: string) => void;
  onNew: () => void;
  toast: (t: string) => void;
}) {
  const [filter, setFilter] = React.useState<"All" | BStatus>("All");
  const q = query.trim().toLowerCase();
  const rows = bookings.filter(
    (b) => (filter === "All" || b.status === filter) && (!q || `${b.id} ${b.client} ${b.trip}`.toLowerCase().includes(q)),
  );
  const set = (id: string, status: BStatus) => {
    setBookings((all) => all.map((b) => (b.id === id ? { ...b, status } : b)));
    toast(`${id} marked ${status.toLowerCase()}`);
  };
  const count = (st: BStatus) => bookings.filter((b) => b.status === st).length;
  return (
    <div className="mt-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {(["Confirmed", "Pending", "Cancelled"] as const).map((st) => (
          <button
            key={st}
            type="button"
            aria-pressed={filter === st}
            onClick={() => setFilter(filter === st ? "All" : st)}
            className={cn(
              "rounded-[22px] border p-5 text-left transition-colors",
              filter === st ? "border-[#075E4B] bg-[#EDF7F2]" : "border-[#E9EDEA] bg-white hover:bg-[#F6F7F5]",
            )}
          >
            <p className="text-sm text-[#7C8188]">{st}</p>
            <p className="mt-1 text-4xl font-semibold tabular-nums">{count(st)}</p>
          </button>
        ))}
      </div>
      <Panel className="p-0">
        <div className="flex flex-wrap items-center gap-3 p-5">
          <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-full border border-[#E9EDEA] px-4 text-sm sm:max-w-xs">
            <Search className="size-4 text-[#7C8188]" />
            <span className="sr-only">Search bookings</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Client, trip or booking ID" className="min-w-0 flex-1 bg-transparent outline-none" />
          </label>
          <Segmented label="Status" value={filter} options={["All", "Confirmed", "Pending", "Cancelled"] as const} onChange={setFilter} />
          <button type="button" onClick={onNew} className="ml-auto inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-white" style={{ background: C.forestDark }}>
            <Plus className="size-4" /> New booking
          </button>
        </div>
        <ul className="divide-y divide-[#E9EDEA] border-t border-[#E9EDEA]">
          {rows.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EDF7F2] text-xs font-bold text-[#075E4B]">{initials(b.client)}</span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{b.client}</p>
                <p className="truncate text-xs text-[#7C8188]">
                  {b.id} · {b.trip} · {b.pax} pax
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm text-[#7C8188]">
                <Calendar className="size-3.5" />
                {b.date}
              </span>
              <span className="w-20 text-right font-semibold tabular-nums">{money(b.value)}</span>
              <span className={cn("w-24 rounded-full px-2.5 py-1 text-center text-xs font-medium", B_STYLE[b.status])}>{b.status}</span>
              <span className="flex gap-1">
                <button
                  type="button"
                  disabled={b.status === "Confirmed"}
                  onClick={() => set(b.id, "Confirmed")}
                  aria-label={`Confirm ${b.id}`}
                  className="flex size-8 items-center justify-center rounded-full border border-[#E9EDEA] text-[#075E4B] hover:bg-[#EDF7F2] disabled:opacity-30"
                >
                  <Check className="size-4" />
                </button>
                <button
                  type="button"
                  disabled={b.status === "Cancelled"}
                  onClick={() => set(b.id, "Cancelled")}
                  aria-label={`Cancel ${b.id}`}
                  className="flex size-8 items-center justify-center rounded-full border border-[#E9EDEA] text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                >
                  <X className="size-4" />
                </button>
              </span>
            </li>
          ))}
        </ul>
        {rows.length === 0 && (
          <div className="p-5">
            <Empty text="No bookings match. Clear the search or pick another status." />
          </div>
        )}
      </Panel>
    </div>
  );
}

function PaymentsView({ payments, setPayments, toast }: { payments: Payment[]; setPayments: React.Dispatch<React.SetStateAction<Payment[]>>; toast: (t: string) => void }) {
  const [filter, setFilter] = React.useState<"All" | Status>("All");
  const sum = (st: Status[]) => payments.filter((p) => st.includes(p.status)).reduce((a, p) => a + p.amount, 0);
  const rows = payments.filter((p) => filter === "All" || p.status === filter);
  const act = (id: string, status: Status) => {
    setPayments((all) => all.map((p) => (p.id === id ? { ...p, status } : p)));
    toast(status === "Paid" ? `${id} marked as paid` : `${id} refunded`);
  };
  const cards = [
    { label: "Collected", value: sum(["Paid"]), tone: "text-[#075E4B]" },
    { label: "Open balance", value: sum(["Pending", "Partial"]), tone: "text-amber-700" },
    { label: "Refunded", value: sum(["Refunded"]), tone: "text-slate-500" },
  ];
  return (
    <div className="mt-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Panel key={c.label}>
            <p className="text-sm text-[#7C8188]">{c.label}</p>
            <p className={cn("mt-1 text-4xl font-semibold tracking-tight tabular-nums", c.tone)}>{money(c.value)}</p>
          </Panel>
        ))}
      </div>
      <Panel className="p-0">
        <div className="flex flex-wrap items-center gap-3 p-5">
          <h2 className="font-medium">All payments</h2>
          <div className="ml-auto">
            <Segmented label="Status" value={filter} options={["All", "Paid", "Pending", "Partial", "Refunded"] as const} onChange={setFilter} />
          </div>
        </div>
        <ul className="divide-y divide-[#E9EDEA] border-t border-[#E9EDEA]">
          {rows.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{p.traveler}</p>
                <p className="truncate text-xs text-[#7C8188]">
                  {p.id} · {p.booking} · {p.method}
                </p>
              </div>
              <span className="font-semibold tabular-nums">{money(p.amount)}</span>
              <span className={cn("w-24 rounded-full px-2.5 py-1 text-center text-xs font-medium", STATUS_STYLE[p.status])}>{p.status}</span>
              <span className="flex w-[110px] justify-end">
                {(p.status === "Pending" || p.status === "Partial") && (
                  <button type="button" onClick={() => act(p.id, "Paid")} className="h-8 rounded-full px-3 text-xs font-semibold text-white" style={{ background: C.forest }}>
                    Mark paid
                  </button>
                )}
                {p.status === "Paid" && (
                  <button type="button" onClick={() => act(p.id, "Refunded")} className="h-8 rounded-full border border-[#E9EDEA] px-3 text-xs font-medium hover:bg-[#F6F7F5]">
                    Refund
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
        {rows.length === 0 && (
          <div className="p-5">
            <Empty text="Nothing with this status." />
          </div>
        )}
      </Panel>
    </div>
  );
}

const PARTNER_REPLIES = [
  "Perfect, thank you! Please send the payment link.",
  "Great. We will confirm the names by this evening.",
  "Thanks for the quick answer. Booking it now.",
];
const AI_FOLLOW = "Noted! I have added this to the booking and sent a summary to the team.";

function ConversationsView({ threads, setThreads, aiOn }: { threads: Thread[]; setThreads: React.Dispatch<React.SetStateAction<Thread[]>>; aiOn: boolean }) {
  const [activeId, setActiveId] = React.useState(threads[0]?.id ?? "");
  const [draft, setDraft] = React.useState("");
  const [typing, setTyping] = React.useState<string | null>(null);
  const timers = React.useRef<number[]>([]);
  const listRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const all = timers.current;
    return () => all.forEach((t) => window.clearTimeout(t));
  }, []);
  const active = threads.find((t) => t.id === activeId) ?? threads[0];
  React.useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [active?.msgs.length, typing]);

  const open = (id: string) => {
    setActiveId(id);
    setThreads((all) => all.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
  };
  const push = (id: string, m: Msg) => setThreads((all) => all.map((t) => (t.id === id ? { ...t, msgs: [...t.msgs, m] } : t)));
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !active) return;
    const id = active.id;
    push(id, { from: "me", text, at: "now" });
    setDraft("");
    setTyping(active.name);
    timers.current.push(
      window.setTimeout(() => {
        setTyping(null);
        push(id, { from: "them", text: PARTNER_REPLIES[active.msgs.length % PARTNER_REPLIES.length], at: "now" });
        if (aiOn) timers.current.push(window.setTimeout(() => push(id, { from: "ai", text: AI_FOLLOW, at: "now" }), 900));
      }, 1500),
    );
  };

  return (
    <Panel className="mt-6 grid overflow-hidden p-0 md:grid-cols-[280px_1fr]">
      <ul className="max-h-[220px] overflow-y-auto border-b border-[#E9EDEA] md:max-h-none md:border-r md:border-b-0">
        {threads.map((t) => {
          const last = t.msgs[t.msgs.length - 1];
          return (
            <li key={t.id}>
              <button
                type="button"
                aria-current={t.id === active?.id ? "true" : undefined}
                onClick={() => open(t.id)}
                className={cn("flex w-full gap-3 px-4 py-3.5 text-left transition-colors", t.id === active?.id ? "bg-[#F6F7F5]" : "hover:bg-[#F6F7F5]/60")}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EDF7F2] text-xs font-bold text-[#075E4B]">{initials(t.name)}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{t.name}</span>
                    {t.unread > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-[#AFE32C] text-[11px] font-bold">{t.unread}</span>}
                  </span>
                  <span className="block truncate text-xs text-[#7C8188]">
                    {last?.from === "ai" ? "AI: " : last?.from === "me" ? "You: " : ""}
                    {last?.text}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex h-[480px] flex-col">
        <div className="flex items-center gap-3 border-b border-[#E9EDEA] px-5 py-3.5">
          <p className="font-semibold">{active?.name}</p>
          <span className={cn("ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", aiOn ? "bg-[#EDF7F2] text-[#075E4B]" : "bg-slate-100 text-slate-500")}>
            <Bot className="size-3.5" /> AI agent {aiOn ? "on" : "off"}
          </span>
        </div>
        <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto bg-[#F6F7F5]/60 p-5">
          {active?.msgs.map((m, i) => (
            <div key={i} className={cn("flex", m.from === "them" ? "justify-start" : "justify-end")}>
              <div
                className={cn(
                  "max-w-[78%] rounded-2xl px-3.5 py-2 text-sm",
                  m.from === "them" && "rounded-bl-md bg-white",
                  m.from === "ai" && "rounded-br-md bg-[#EDF7F2] text-[#032D21]",
                  m.from === "me" && "rounded-br-md text-white",
                )}
                style={m.from === "me" ? { background: C.forest } : undefined}
              >
                {m.from === "ai" && (
                  <span className="mb-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#075E4B]">
                    <Sparkles className="size-3" /> AI agent
                  </span>
                )}
                {m.text}
                <span className={cn("mt-0.5 block text-right text-[10px]", m.from === "me" ? "text-white/60" : "text-[#7C8188]")}>{m.at}</span>
              </div>
            </div>
          ))}
          {typing && typing === active?.name && <p className="text-xs text-[#7C8188]">{typing} is typing…</p>}
        </div>
        <form onSubmit={send} className="flex gap-2 border-t border-[#E9EDEA] p-3">
          <label className="sr-only" htmlFor="ag-reply">
            Reply
          </label>
          <input
            id="ag-reply"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a reply"
            className="h-11 min-w-0 flex-1 rounded-full bg-[#F6F7F5] px-4 text-sm outline-none focus:ring-2 focus:ring-[#075E4B]/30"
          />
          <button type="submit" aria-label="Send" disabled={!draft.trim()} className="flex size-11 items-center justify-center rounded-full text-white disabled:opacity-40" style={{ background: C.forest }}>
            <Send className="size-4" />
          </button>
        </form>
      </div>
    </Panel>
  );
}

function PackagesView({ toast }: { toast: (t: string) => void }) {
  const [pkgs, setPkgs] = React.useState(SEED_PACKAGES);
  const [filter, setFilter] = React.useState<"All" | "Live" | "Paused">("All");
  const rows = pkgs.filter((p) => filter === "All" || (filter === "Live" ? p.active : !p.active));
  const toggle = (id: string) => {
    const p = pkgs.find((x) => x.id === id);
    setPkgs((all) => all.map((x) => (x.id === id ? { ...x, active: !x.active } : x)));
    if (p) toast(`${p.name} ${p.active ? "paused" : "is live again"}`);
  };
  return (
    <div className="mt-6">
      <Segmented label="Show" value={filter} options={["All", "Live", "Paused"] as const} onChange={setFilter} />
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((p) => {
          const pct = Math.round((p.sold / p.seats) * 100);
          return (
            <article key={p.id} className={cn("overflow-hidden rounded-[22px] border border-[#E9EDEA] bg-white transition-opacity", !p.active && "opacity-60")}>
              <div className="relative h-28 p-5 text-white" style={{ background: `linear-gradient(135deg, ${p.tint}, ${C.forestDark})` }}>
                <MapPin className="size-5 text-[#AFE32C]" />
                <p className="mt-3 font-semibold">{p.name}</p>
                <span className="absolute top-4 right-4 rounded-full bg-white/15 px-2.5 py-1 text-xs">
                  {p.days} {p.days === 1 ? "day" : "days"}
                </span>
              </div>
              <div className="p-5">
                <div className="flex items-end justify-between">
                  <p className="text-2xl font-semibold tabular-nums">
                    {money(p.price)}
                    <span className="text-sm font-normal text-[#7C8188]"> / pax</span>
                  </p>
                  <p className="text-sm text-[#7C8188]">
                    {p.sold}/{p.seats} sold
                  </p>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#EEF3DD]">
                  <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: pct > 85 ? C.lime : C.forestMid }} />
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-medium">{p.active ? "Live for partners" : "Paused"}</span>
                  <Switch on={p.active} onClick={() => toggle(p.id)} label={`${p.name} live`} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {rows.length === 0 && (
        <div className="mt-5">
          <Empty text="No packages here." />
        </div>
      )}
    </div>
  );
}

function HotelsView({ query, setQuery, toast }: { query: string; setQuery: (q: string) => void; toast: (t: string) => void }) {
  const [hotels, setHotels] = React.useState(SEED_HOTELS);
  const cities = ["All", ...Array.from(new Set(SEED_HOTELS.map((h) => h.city)))];
  const [city, setCity] = React.useState<string>("All");
  const q = query.trim().toLowerCase();
  const rows = hotels.filter((h) => (city === "All" || h.city === city) && (!q || `${h.name} ${h.city}`.toLowerCase().includes(q)));
  const hold = (id: string) => {
    const h = hotels.find((x) => x.id === id);
    if (!h || h.rooms === 0) return;
    setHotels((all) => all.map((x) => (x.id === id ? { ...x, rooms: x.rooms - 1 } : x)));
    toast(`1 room held at ${h.name}`);
  };
  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-full border border-[#E9EDEA] bg-white px-4 text-sm sm:max-w-xs">
          <Search className="size-4 text-[#7C8188]" />
          <span className="sr-only">Search hotels</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Hotel or city" className="min-w-0 flex-1 bg-transparent outline-none" />
        </label>
        <Segmented label="City" value={city} options={cities} onChange={setCity} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((h) => (
          <Panel key={h.id} className="flex items-center gap-4 p-5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDF7F2] text-[#075E4B]">
              <Hotel className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{h.name}</p>
              <p className="flex items-center gap-1 text-xs text-[#7C8188]">
                {h.city} ·
                {Array.from({ length: h.stars }).map((_, i) => (
                  <Star key={i} className="size-3 fill-[#AFE32C] text-[#AFE32C]" />
                ))}
              </p>
              <p className="mt-1 text-sm">
                <b className="tabular-nums">{money(h.rate)}</b> <span className="text-[#7C8188]">/ night · </span>
                <span className={h.rooms === 0 ? "text-rose-600" : h.rooms < 4 ? "text-amber-700" : "text-[#075E4B]"}>{h.rooms === 0 ? "Sold out" : `${h.rooms} rooms left`}</span>
              </p>
            </div>
            <button type="button" disabled={h.rooms === 0} onClick={() => hold(h.id)} className="h-9 rounded-full px-4 text-sm font-semibold text-white disabled:opacity-30" style={{ background: C.forestDark }}>
              Hold room
            </button>
          </Panel>
        ))}
      </div>
      {rows.length === 0 && <Empty text="No hotels match." />}
    </div>
  );
}

function RatesView() {
  const [rates, setRates] = React.useState(SEED_RATES);
  const update = (id: string, key: "cost" | "sell", v: string) => {
    const n = Math.max(0, Number(v.replace(/[^0-9.]/g, "")) || 0);
    setRates((all) => all.map((r) => (r.id === id ? { ...r, [key]: n } : r)));
  };
  const avg = rates.reduce((a, r) => a + (r.sell ? (r.sell - r.cost) / r.sell : 0), 0) / Math.max(rates.length, 1);
  return (
    <Panel className="mt-6 p-0">
      <div className="flex flex-wrap items-center gap-3 p-5">
        <h2 className="font-medium">Rate sheet 2026</h2>
        <span className="ml-auto rounded-full bg-[#EDF7F2] px-3 py-1 text-sm font-medium text-[#075E4B]">Average margin {Math.round(avg * 100)}%</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-y border-[#E9EDEA] bg-[#F6F7F5] text-left text-xs text-[#7C8188]">
              <th className="px-5 py-3 font-medium">Supplier / service</th>
              <th className="px-3 py-3 font-medium">Cost</th>
              <th className="px-3 py-3 font-medium">Sell</th>
              <th className="px-5 py-3 font-medium">Margin</th>
            </tr>
          </thead>
          <tbody>
            {rates.map((r) => {
              const m = r.sell ? (r.sell - r.cost) / r.sell : 0;
              return (
                <tr key={r.id} className="border-b border-[#E9EDEA] last:border-0">
                  <td className="px-5 py-3">
                    <p className="font-medium">{r.supplier}</p>
                    <p className="text-xs text-[#7C8188]">{r.service}</p>
                  </td>
                  {(["cost", "sell"] as const).map((k) => (
                    <td key={k} className="px-3 py-3">
                      <label className="flex h-9 w-28 items-center rounded-lg border border-[#E9EDEA] px-2 focus-within:border-[#075E4B]">
                        <span className="text-[#7C8188]">$</span>
                        <span className="sr-only">
                          {k} for {r.service}
                        </span>
                        <input inputMode="decimal" value={r[k]} onChange={(e) => update(r.id, k, e.target.value)} className="w-full bg-transparent pl-1 tabular-nums outline-none" />
                      </label>
                    </td>
                  ))}
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className={cn("w-12 font-semibold tabular-nums", m < 0.15 ? "text-rose-600" : m < 0.25 ? "text-amber-700" : "text-[#075E4B]")}>{Math.round(m * 100)}%</span>
                      <span className="h-2 w-24 overflow-hidden rounded-full bg-[#EEF3DD]">
                        <span className="block h-full rounded-full bg-[#358675] transition-[width]" style={{ width: `${Math.max(0, Math.min(100, m * 100))}%` }} />
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function TransportView({ toast }: { toast: (t: string) => void }) {
  const [fleet, setFleet] = React.useState(SEED_FLEET);
  const next: Record<VStatus, VStatus> = { Available: "On trip", "On trip": "Available", Service: "Available" };
  const label: Record<VStatus, string> = { Available: "Send on trip", "On trip": "Mark back", Service: "Back from service" };
  const move = (id: string) => {
    const v = fleet.find((x) => x.id === id);
    if (!v) return;
    setFleet((all) => all.map((x) => (x.id === id ? { ...x, status: next[x.status] } : x)));
    toast(`${v.name} is now ${next[v.status].toLowerCase()}`);
  };
  return (
    <div className="mt-6 space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {(["Available", "On trip", "Service"] as const).map((st) => (
          <Panel key={st} className="p-5">
            <p className="text-sm text-[#7C8188]">{st}</p>
            <p className="mt-1 text-4xl font-semibold tabular-nums">{fleet.filter((v) => v.status === st).length}</p>
          </Panel>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {fleet.map((v) => (
          <Panel key={v.id} className="flex items-center gap-4 p-5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#F6F7F5]">{v.seats > 12 ? <Bus className="size-5" /> : <Car className="size-5" />}</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {v.name} <span className="text-xs font-normal text-[#7C8188]">{v.plate}</span>
              </p>
              <p className="text-xs text-[#7C8188]">
                {v.seats} seats · Driver {v.driver}
              </p>
              <span className={cn("mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium", V_STYLE[v.status])}>{v.status}</span>
            </div>
            <button type="button" onClick={() => move(v.id)} className="h-9 rounded-full border border-[#E9EDEA] px-4 text-sm font-medium hover:bg-[#F6F7F5]">
              {label[v.status]}
            </button>
          </Panel>
        ))}
      </div>
    </div>
  );
}

function TasksView({ tasks, setTasks, toast }: { tasks: Task[]; setTasks: React.Dispatch<React.SetStateAction<Task[]>>; toast: (t: string) => void }) {
  const [filter, setFilter] = React.useState<"All" | TStatus>("Waiting");
  const rows = tasks.filter((t) => filter === "All" || t.status === filter);
  const decide = (id: string, status: TStatus) => {
    setTasks((all) => all.map((t) => (t.id === id ? { ...t, status } : t)));
    toast(status === "Waiting" ? "Moved back to waiting" : status);
  };
  return (
    <div className="mt-6">
      <Segmented label="Show" value={filter} options={["Waiting", "Approved", "Rejected", "All"] as const} onChange={setFilter} />
      <ul className="mt-5 space-y-3">
        {rows.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-4 rounded-[22px] border border-[#E9EDEA] bg-white p-5">
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-full",
                t.status === "Approved" ? "bg-[#EDF7F2] text-[#075E4B]" : t.status === "Rejected" ? "bg-slate-100 text-slate-500" : "bg-amber-50 text-amber-700",
              )}
            >
              {t.status === "Approved" ? <Check className="size-4" /> : t.status === "Rejected" ? <X className="size-4" /> : <Clock className="size-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{t.title}</p>
              <p className="text-xs text-[#7C8188]">
                {t.who}
                {t.amount ? ` · ${money(t.amount)}` : ""}
              </p>
            </div>
            {t.status === "Waiting" ? (
              <span className="flex gap-2">
                <button type="button" onClick={() => decide(t.id, "Rejected")} className="h-9 rounded-full border border-[#E9EDEA] px-4 text-sm font-medium hover:bg-[#F6F7F5]">
                  Reject
                </button>
                <button type="button" onClick={() => decide(t.id, "Approved")} className="h-9 rounded-full px-4 text-sm font-semibold text-white" style={{ background: C.forest }}>
                  Approve
                </button>
              </span>
            ) : (
              <button type="button" onClick={() => decide(t.id, "Waiting")} className="text-sm text-[#7C8188] hover:text-[#111714] hover:underline">
                Undo
              </button>
            )}
          </li>
        ))}
      </ul>
      {rows.length === 0 && (
        <div className="mt-5">
          <Empty text="All clear. Nothing here." />
        </div>
      )}
    </div>
  );
}

function AiView({ aiOn, setAiOn, toast }: { aiOn: boolean; setAiOn: (v: boolean) => void; toast: (t: string) => void }) {
  const [opts, setOpts] = React.useState({ quotes: true, followUps: true, handoff: false });
  const [tone, setTone] = React.useState<"Friendly" | "Formal" | "Short">("Friendly");
  const [delay, setDelay] = React.useState(30);
  const rows: { key: keyof typeof opts; title: string; desc: string }[] = [
    { key: "quotes", title: "Send price quotes", desc: "The agent quotes from your package and rate sheets." },
    { key: "followUps", title: "Follow up on holds", desc: "A reminder 2 hours before a seat hold expires." },
    { key: "handoff", title: "Hand off big groups", desc: "Groups over 15 people go straight to you." },
  ];
  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <Panel>
        <div className="flex items-center gap-4">
          <span className="flex size-12 items-center justify-center rounded-2xl text-white" style={{ background: C.forest }}>
            <Bot className="size-5" />
          </span>
          <div className="flex-1">
            <p className="font-semibold">WhatsApp AI agent</p>
            <p className="text-sm text-[#7C8188]">{aiOn ? "Answering new chats now" : "Paused. Chats wait for you."}</p>
          </div>
          <Switch on={aiOn} onClick={() => setAiOn(!aiOn)} label="AI agent on" />
        </div>
        <ul className="mt-6 divide-y divide-[#E9EDEA]">
          {rows.map((r) => (
            <li key={r.key} className="flex items-center gap-4 py-4">
              <div className="flex-1">
                <p className="font-medium">{r.title}</p>
                <p className="text-sm text-[#7C8188]">{r.desc}</p>
              </div>
              <Switch on={opts[r.key]} onClick={() => setOpts((o) => ({ ...o, [r.key]: !o[r.key] }))} label={r.title} />
            </li>
          ))}
        </ul>
      </Panel>
      <Panel className="flex flex-col">
        <p className="font-medium">Tone of voice</p>
        <div className="mt-3">
          <Segmented label="Tone" value={tone} options={["Friendly", "Formal", "Short"] as const} onChange={setTone} />
        </div>
        <label htmlFor="ag-delay" className="mt-6 flex justify-between font-medium">
          Reply after <span className="text-[#075E4B] tabular-nums">{delay}s</span>
        </label>
        <input id="ag-delay" type="range" min={0} max={120} step={5} value={delay} onChange={(e) => setDelay(Number(e.target.value))} className="mt-3 w-full accent-[#075E4B]" />
        <div className="mt-6 rounded-2xl bg-[#F6F7F5] p-4 text-sm">
          <p className="text-xs font-semibold text-[#075E4B]">Preview</p>
          <p className="mt-1">
            {tone === "Friendly" && "Hi! Yes, we still have seats on the 12th. Want me to hold 4 for you?"}
            {tone === "Formal" && "Good morning. Seats are available on 12 October. Shall I reserve four places?"}
            {tone === "Short" && "Seats open on the 12th. Hold 4?"}
          </p>
        </div>
        <button type="button" onClick={() => toast("AI agent settings saved")} className="mt-6 h-11 rounded-full text-sm font-semibold text-white lg:mt-auto" style={{ background: C.forestDark }}>
          Save settings
        </button>
      </Panel>
    </div>
  );
}

function NewBookingDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (b: Omit<Booking, "id" | "status">) => void }) {
  const [client, setClient] = React.useState("");
  const [trip, setTrip] = React.useState(SEED_PACKAGES[0].name);
  const [pax, setPax] = React.useState(2);
  const [date, setDate] = React.useState("2026-11-04");
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    ref.current?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const price = SEED_PACKAGES.find((p) => p.name === trip)?.price ?? 0;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.trim()) return;
    onCreate({ client: client.trim(), trip, pax, date, value: price * pax });
  };
  const field = "mt-1.5 h-11 w-full rounded-xl border border-[#E9EDEA] bg-[#F6F7F5] px-3 text-sm outline-none focus:border-[#075E4B]";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-[#032D21]/40 backdrop-blur-sm" />
      <form role="dialog" aria-modal="true" aria-labelledby="ag-new-title" onSubmit={submit} className="relative w-full max-w-md rounded-[26px] bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="ag-new-title" className="text-xl font-semibold">
            New booking
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-9 items-center justify-center rounded-full hover:bg-[#F6F7F5]">
            <X className="size-4" />
          </button>
        </div>
        <label className="mt-5 block text-sm font-medium">
          Client
          <input ref={ref} value={client} onChange={(e) => setClient(e.target.value)} placeholder="Agency or traveler name" className={field} />
        </label>
        <label className="mt-4 block text-sm font-medium">
          Trip
          <select value={trip} onChange={(e) => setTrip(e.target.value)} className={field}>
            {SEED_PACKAGES.map((p) => (
              <option key={p.id}>{p.name}</option>
            ))}
          </select>
        </label>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block text-sm font-medium">
            Travelers
            <input type="number" min={1} max={40} value={pax} onChange={(e) => setPax(Math.max(1, Number(e.target.value) || 1))} className={field} />
          </label>
          <label className="block text-sm font-medium">
            Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={field} />
          </label>
        </div>
        <p className="mt-5 flex justify-between rounded-xl bg-[#EDF7F2] px-4 py-3 text-sm">
          <span>Total</span>
          <b className="text-[#075E4B] tabular-nums">{money(price * pax)}</b>
        </p>
        <button type="submit" disabled={!client.trim()} className="mt-5 h-12 w-full rounded-full text-sm font-semibold text-white disabled:opacity-40" style={{ background: C.forestDark }}>
          Create booking
        </button>
      </form>
    </div>
  );
}

/* ─────────────────────────── component ─────────────────────────── */

export interface AgencyDashboardProps {
  agencyName?: string;
  ownerName?: string;
  className?: string;
}

/** A forest-green travel agency workspace: dashboard, bookings, payments, WhatsApp inbox, packages, hotels, rates, fleet, approvals and AI settings. Every tab works. */
export function AgencyDashboard({ agencyName = "Atlas Travel", ownerName = "Safwan", className }: AgencyDashboardProps) {
  const [view, setView] = React.useState<ViewId>("dashboard");
  const [bookings, setBookings] = React.useState(SEED_BOOKINGS);
  const [payments, setPayments] = React.useState(PAYMENTS);
  const [threads, setThreads] = React.useState(SEED_THREADS);
  const [tasks, setTasks] = React.useState(SEED_TASKS);
  const [aiOn, setAiOn] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const [dialog, setDialog] = React.useState(false);
  const [bell, setBell] = React.useState(false);
  const [toasts, setToasts] = React.useState<{ id: number; text: string }[]>([]);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const seq = React.useRef(0);

  const toast = React.useCallback((text: string) => {
    seq.current += 1;
    const id = seq.current;
    setToasts((t) => [...t.slice(-2), { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);
  const go = React.useCallback((v: ViewId) => {
    setView(v);
    setBell(false);
  }, []);
  const closeDialog = React.useCallback(() => setDialog(false), []);

  React.useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const unread = threads.reduce((a, t) => a + t.unread, 0);
  const waiting = tasks.filter((t) => t.status === "Waiting").length;
  const badge: Partial<Record<ViewId, string>> = {
    bookings: (TOTALS.year.bookings + bookings.length - SEED_BOOKINGS.length).toLocaleString("en-US"),
    conversations: unread ? String(unread) : undefined,
    tasks: waiting ? String(waiting) : undefined,
  };
  const [title, sub] = TITLES[view];

  const onSearch = (q: string) => {
    setQuery(q);
    if (q && view !== "bookings" && view !== "hotels") setView("bookings");
  };
  const create = (b: Omit<Booking, "id" | "status">) => {
    const n = Math.max(...bookings.map((x) => Number(x.id.slice(3)))) + 1;
    setBookings((all) => [{ ...b, id: `BK-${n}`, status: "Pending" }, ...all]);
    setDialog(false);
    setQuery("");
    setView("bookings");
    toast(`BK-${n} created for ${b.client}`);
  };

  return (
    <div className={cn("min-h-svh w-full bg-[#DDE0DC] p-3 font-sans text-[#111714] sm:p-5", className)}>
      <div className="mx-auto flex max-w-[1600px] overflow-hidden rounded-[26px] bg-white">
        {/* sidebar */}
        <aside className="hidden w-[250px] shrink-0 flex-col border-r border-[#E9EDEA] p-4 lg:flex">
          <div className="flex items-center gap-2.5 px-2 py-3">
            <span className="flex size-10 items-center justify-center rounded-xl text-white" style={{ background: C.forest }}>
              <Zap className="size-5" />
            </span>
            <div className="leading-tight">
              <p className="font-semibold">{agencyName}</p>
              <p className="text-[11px] tracking-[0.2em] text-[#7C8188]">TOUR & TRAVEL</p>
            </div>
          </div>
          <label className="mt-4 flex h-11 items-center gap-2 rounded-xl bg-[#F6F7F5] px-3 text-sm text-[#7C8188] focus-within:ring-2 focus-within:ring-[#075E4B]/25">
            <Search className="size-4" />
            <span className="sr-only">Search bookings and hotels</span>
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search"
              className="min-w-0 flex-1 bg-transparent text-[#111714] outline-none placeholder:text-[#7C8188]"
            />
            <kbd className="rounded-md bg-white px-1.5 py-0.5 text-[10px] text-[#111714] shadow-sm">Ctrl K</kbd>
          </label>
          <p className="mt-6 px-3 text-[11px] font-medium tracking-wider text-[#92969B]">MENU</p>
          <nav className="mt-2 space-y-0.5" aria-label="Sections">
            {NAV.map((n) => (
              <button
                key={n.id}
                type="button"
                aria-current={view === n.id ? "page" : undefined}
                onClick={() => go(n.id)}
                className={cn(
                  "relative flex h-10 w-full items-center gap-3 rounded-xl px-3 text-[15px] transition-colors",
                  view === n.id ? "bg-[#F6F7F5] font-medium" : "text-[#111714]/80 hover:bg-[#F6F7F5]/70",
                )}
              >
                {view === n.id && <span className="absolute top-2 bottom-2 -left-4 w-1 rounded-r" style={{ background: C.forest }} />}
                <n.icon className="size-[18px]" />
                {n.label}
                {badge[n.id] && <span className={cn("ml-auto rounded-md px-1.5 text-xs font-medium", n.id === "bookings" ? "bg-[#F6F7F5]" : "bg-[#AFE32C]")}>{badge[n.id]}</span>}
              </button>
            ))}
          </nav>
          <p className="mt-5 px-3 text-[11px] font-medium tracking-wider text-[#92969B]">TOOLS</p>
          <button
            type="button"
            aria-current={view === "ai" ? "page" : undefined}
            onClick={() => go("ai")}
            className={cn("mt-2 flex h-10 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors", view === "ai" ? "bg-[#F6F7F5] font-medium" : "text-[#111714]/80 hover:bg-[#F6F7F5]")}
          >
            <Bot className="size-[18px]" /> AI Agent Settings
          </button>
          <div className="mt-auto rounded-2xl bg-[#F6F7F5] p-4">
            <p className="font-semibold">Quick Booking</p>
            <button
              type="button"
              onClick={() => setDialog(true)}
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition-transform active:scale-95"
              style={{ background: C.forestDark }}
            >
              <Plus className="size-4" /> New Booking
            </button>
            <button type="button" onClick={() => go("bookings")} className="mt-2 w-full text-center text-sm text-[#075E4B] hover:underline">
              View bookings
            </button>
          </div>
        </aside>

        {/* main */}
        <main className="min-w-0 flex-1 p-4 sm:p-7">
          <header className="flex flex-wrap items-start gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
              <p className="mt-1 text-sm text-[#7C8188]">{sub}</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="flex h-9 items-center gap-1.5 rounded-full bg-[#EDF7F2] px-3 text-sm font-medium text-[#075E4B]">
                <span className="size-1.5 animate-pulse rounded-full bg-[#22C99B]" /> Live
              </span>
              <div className="relative">
                <button
                  type="button"
                  aria-label="Notifications"
                  aria-expanded={bell}
                  onClick={() => setBell((b) => !b)}
                  className="relative flex size-10 items-center justify-center rounded-full border border-[#E9EDEA] hover:bg-[#F6F7F5]"
                >
                  <Bell className="size-4" />
                  {unread + waiting > 0 && <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-[#AFE32C] text-[10px] font-bold">{unread + waiting}</span>}
                </button>
                {bell && (
                  <div className="absolute top-12 right-0 z-30 w-72 rounded-2xl border border-[#E9EDEA] bg-white p-2 shadow-xl">
                    <button type="button" onClick={() => go("conversations")} className="flex w-full items-center gap-3 rounded-xl p-3 text-left text-sm hover:bg-[#F6F7F5]">
                      <MessageCircle className="size-4 text-[#075E4B]" /> {unread ? `${unread} unread WhatsApp ${unread === 1 ? "message" : "messages"}` : "No unread chats"}
                    </button>
                    <button type="button" onClick={() => go("tasks")} className="flex w-full items-center gap-3 rounded-xl p-3 text-left text-sm hover:bg-[#F6F7F5]">
                      <CircleCheck className="size-4 text-amber-600" /> {waiting ? `${waiting} ${waiting === 1 ? "approval" : "approvals"} waiting` : "Nothing waiting"}
                    </button>
                  </div>
                )}
              </div>
              <span className="hidden items-center gap-2.5 rounded-full border border-[#E9EDEA] py-1 pr-4 pl-1 sm:flex">
                <span className="flex size-8 items-center justify-center rounded-full bg-[#AFE32C] text-sm font-bold">{ownerName[0]}</span>
                <span className="leading-tight">
                  <span className="block text-sm font-semibold">{ownerName}</span>
                  <span className="block text-xs text-[#7C8188]">Agency owner</span>
                </span>
              </span>
            </div>
          </header>

          {/* small screens: the sidebar becomes a row of tabs */}
          <nav aria-label="Sections" className="-mx-4 mt-5 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:hidden">
            {[...NAV, { id: "ai" as const, icon: Bot, label: "AI Agent" }].map((n) => (
              <button
                key={n.id}
                type="button"
                aria-current={view === n.id ? "page" : undefined}
                onClick={() => go(n.id)}
                className={cn("flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm transition-colors", view === n.id ? "text-white" : "bg-[#F6F7F5] text-[#111714]/80")}
                style={view === n.id ? { background: C.forest } : undefined}
              >
                <n.icon className="size-4" /> {n.label}
              </button>
            ))}
          </nav>

          <div key={view} className="animate-in fade-in slide-in-from-bottom-1 duration-300">
            {view === "dashboard" && <Overview payments={payments} onOpenPayments={() => go("payments")} onOpenRates={() => go("rates")} />}
            {view === "bookings" && <BookingsView bookings={bookings} setBookings={setBookings} query={query} setQuery={setQuery} onNew={() => setDialog(true)} toast={toast} />}
            {view === "payments" && <PaymentsView payments={payments} setPayments={setPayments} toast={toast} />}
            {view === "conversations" && <ConversationsView threads={threads} setThreads={setThreads} aiOn={aiOn} />}
            {view === "packages" && <PackagesView toast={toast} />}
            {view === "hotels" && <HotelsView query={query} setQuery={setQuery} toast={toast} />}
            {view === "rates" && <RatesView />}
            {view === "transport" && <TransportView toast={toast} />}
            {view === "tasks" && <TasksView tasks={tasks} setTasks={setTasks} toast={toast} />}
            {view === "ai" && <AiView aiOn={aiOn} setAiOn={setAiOn} toast={toast} />}
          </div>
        </main>
      </div>

      {dialog && <NewBookingDialog onClose={closeDialog} onCreate={create} />}

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <p key={t.id} className="animate-in fade-in slide-in-from-bottom-2 flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-white shadow-xl" style={{ background: C.forestDark }}>
            <Check className="size-4 text-[#AFE32C]" /> {t.text}
          </p>
        ))}
      </div>
    </div>
  );
}

export default AgencyDashboard;
