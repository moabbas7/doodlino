"use client";

import * as React from "react";
import {
  Bell,
  Check,
  Clock,
  Hotel,
  MapPin,
  Send,
  Sparkles,
  Star,
  X,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  Calculator,
  ChevronDown,
  CircleCheck,
  CreditCard,
  DollarSign,
  FileText,
  LayoutGrid,
  LogOut,
  MessageCircle,
  Package,
  Phone,
  Plane,
  Plus,
  ReceiptText,
  Search,
  Ticket,
  TrendingUp,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ───────────────────────────── data ───────────────────────────── */

type Year = "2026" | "2025";

interface Dataset {
  bookings: number;
  travelers: number;
  value: string;
  growth: string;
  growthNote: string;
  services: { name: string; count: number }[];
  months: number[];
  revenue: { label: string; value: string; pct: number }[];
  destinations: { name: string; count: number }[];
  pending: string;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const DATA: Record<Year, Dataset> = {
  "2026": {
    bookings: 42,
    travelers: 107,
    value: "$18k",
    growth: "+162.5%",
    growthNote: "vs 2025: 16 bookings",
    services: [
      { name: "Transfers", count: 19 },
      { name: "Tours & activities", count: 17 },
      { name: "Hotels & packages", count: 6 },
      { name: "Other services", count: 0 },
    ],
    months: [4, 1, 2, 4, 1, 1, 1, 1, 9, 2, 4, 0],
    revenue: [
      { label: "Today", value: "$3.7k", pct: 0.82 },
      { label: "This week", value: "$5.1k", pct: 0.58 },
      { label: "This month", value: "$7.2k", pct: 0.7 },
    ],
    destinations: [
      { name: "Langkawi", count: 15 },
      { name: "Kuala Lumpur", count: 11 },
      { name: "Genting Highlands", count: 7 },
      { name: "Dubai", count: 5 },
    ],
    pending: "$230",
  },
  "2025": {
    bookings: 16,
    travelers: 41,
    value: "$7k",
    growth: "+45.0%",
    growthNote: "vs 2024: 11 bookings",
    services: [
      { name: "Transfers", count: 7 },
      { name: "Tours & activities", count: 5 },
      { name: "Hotels & packages", count: 3 },
      { name: "Other services", count: 1 },
    ],
    months: [1, 0, 1, 2, 1, 0, 2, 3, 2, 1, 2, 1],
    revenue: [
      { label: "Today", value: "$0.9k", pct: 0.3 },
      { label: "This week", value: "$1.8k", pct: 0.42 },
      { label: "This month", value: "$2.6k", pct: 0.51 },
    ],
    destinations: [
      { name: "Dubai", count: 6 },
      { name: "Istanbul", count: 4 },
      { name: "Kuala Lumpur", count: 3 },
      { name: "Langkawi", count: 2 },
    ],
    pending: "$90",
  },
};

/* Rough land mask, 5° cells, lon -20…155, lat 75…-15 ("#" = land). */
const LAND = [
  "........#.####################......",
  ".......######################.......",
  "......#######################.......",
  ".....########################.##....",
  "...#.########################.#.....",
  "...##########################.......",
  "....#########################.......",
  "...###.#######################......",
  "...##..######.##############........",
  "..########.###.#########.###........",
  "..#########..####.######.##.........",
  "..##########..###..###...##.##......",
  "..##########...##..##....#.##.......",
  "...#########...#...#.....#####......",
  ".....#######..........###.####......",
  "......######...........#.####.#.....",
  "......######.............###.###....",
  ".......#####..............#..####...",
];

const PINS: Record<string, [number, number]> = {
  Langkawi: [99.8, 6.3],
  "Kuala Lumpur": [101.7, 3.1],
  "Genting Highlands": [101.8, 3.4],
  Dubai: [55.3, 25.2],
  Istanbul: [29, 41],
};

/* ─────────────────────────── helpers ─────────────────────────── */

function useMounted(delay = 60) {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const t = window.setTimeout(() => setOn(true), delay);
    return () => window.clearTimeout(t);
  }, [delay]);
  return on;
}

function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-[22px] border border-violet-100 bg-white p-5 shadow-[0_8px_30px_-18px_rgba(76,29,149,0.25)]", className)}>
      {children}
    </section>
  );
}

function Stat({ label, value, icon: Icon, accent, note }: { label: string; value: string; icon: React.ElementType; accent?: boolean; note?: string }) {
  return (
    <Card className="flex flex-col justify-between">
      <p className="text-[13px] text-slate-500">{label}</p>
      <div className="mt-5 flex items-end justify-between">
        <div>
          <p className={cn("text-[28px] leading-none font-extrabold tracking-tight", accent ? "text-emerald-700" : "text-[#1e1442]")}>{value}</p>
          {note && <p className="mt-2 text-[11px] text-slate-500">{note}</p>}
        </div>
        <span className="flex size-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
          <Icon className="size-4" />
        </span>
      </div>
    </Card>
  );
}

function Donut({ services, total, on }: { services: Dataset["services"]; total: number; on: boolean }) {
  const colors = ["#6d28d9", "#a855f7", "#c4b5fd", "#ede9fe"];
  const R = 54;
  const C = 2 * Math.PI * R;
  const fracs = services.map((s) => (total ? s.count / total : 0));
  const starts = fracs.map((_, i) => fracs.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <div className="relative size-[150px] shrink-0">
      <svg viewBox="0 0 150 150" className="size-full -rotate-90">
        <circle cx="75" cy="75" r={R} fill="none" stroke="#f3f0ff" strokeWidth="22" />
        {services.map((s, i) => {
          const dash = on ? fracs[i] * C : 0;
          return (
            <circle
              key={s.name}
              cx="75"
              cy="75"
              r={R}
              fill="none"
              stroke={colors[i]}
              strokeWidth="22"
              strokeDasharray={`${dash} ${C}`}
              strokeDashoffset={-starts[i] * C}
              style={{ transition: `stroke-dasharray 900ms cubic-bezier(.22,1,.36,1) ${i * 120}ms` }}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold text-[#1e1442]">{total}</span>
        <span className="text-[11px] text-slate-500">Total</span>
      </div>
    </div>
  );
}

function Ring({ pct, value, label, on, i }: { pct: number; value: string; label: string; on: boolean; i: number }) {
  const R = 40;
  const C = 2 * Math.PI * R;
  const shades = ["#6d28d9", "#c4b5fd", "#a855f7"];
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative size-[100px]">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r={R} fill="none" stroke="#f3f0ff" strokeWidth="7" />
          <circle
            cx="50"
            cy="50"
            r={R}
            fill="none"
            stroke={shades[i]}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={`${on ? pct * C : 0} ${C}`}
            style={{ transition: `stroke-dasharray 1s cubic-bezier(.22,1,.36,1) ${200 + i * 150}ms` }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[15px] font-extrabold text-[#1e1442]">{value}</span>
      </div>
      <span className="text-[13px] text-slate-500">{label}</span>
    </div>
  );
}

function DotMap({ destinations }: { destinations: Dataset["destinations"] }) {
  const W = 480;
  const H = 230;
  const cw = W / 36;
  const ch = H / 18;
  const max = Math.max(...destinations.map((d) => d.count), 1);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Map of booking destinations">
      {LAND.flatMap((row, r) =>
        Array.from(row).map((c, k) =>
          c === "#" ? <rect key={`${r}-${k}`} x={k * cw + 1} y={r * ch + 1} width={cw - 2} height={ch - 2} rx={3} fill="#ede9fe" /> : null,
        ),
      )}
      {destinations.map((d, i) => {
        const p = PINS[d.name];
        if (!p) return null;
        const x = ((p[0] + 20) / 180) * W;
        const y = ((75 - p[1]) / 90) * H;
        const rad = 5 + (d.count / max) * 5;
        return (
          <g key={d.name}>
            <circle cx={x} cy={y} r={rad * 1.9} fill="#7c3aed" opacity="0.15">
              <animate attributeName="r" values={`${rad};${rad * 2.4};${rad}`} dur="2.6s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.3;0;0.3" dur="2.6s" begin={`${i * 0.4}s`} repeatCount="indefinite" />
            </circle>
            <circle cx={x} cy={y} r={rad} fill="#6d28d9" stroke="#fff" strokeWidth="2">
              <title>{`${d.name}: ${d.count} bookings`}</title>
            </circle>
          </g>
        );
      })}
    </svg>
  );
}

/* ─────────────────────────── sections ─────────────────────────── */

type ViewId =
  | "dashboard"
  | "bookings"
  | "inbox"
  | "calls"
  | "packages"
  | "quotes"
  | "transfers"
  | "suppliers"
  | "hotels"
  | "invoices"
  | "payments"
  | "guides"
  | "approvals";

const NAV_TOP: { id: ViewId; icon: React.ElementType; label: string }[] = [
  { id: "dashboard", icon: LayoutGrid, label: "Dashboard" },
  { id: "bookings", icon: ReceiptText, label: "Bookings" },
  { id: "inbox", icon: MessageCircle, label: "WhatsApp inbox" },
  { id: "calls", icon: Phone, label: "Calls" },
  { id: "packages", icon: Package, label: "Packages" },
  { id: "quotes", icon: Calculator, label: "Quote builder" },
  { id: "transfers", icon: Bus, label: "Transfers" },
];
const NAV_MID: { id: ViewId; icon: React.ElementType; label: string }[] = [
  { id: "suppliers", icon: Briefcase, label: "Suppliers" },
  { id: "hotels", icon: Building2, label: "Hotels" },
  { id: "invoices", icon: FileText, label: "Invoices" },
  { id: "payments", icon: CreditCard, label: "Payments" },
  { id: "guides", icon: BookOpen, label: "Itineraries" },
  { id: "approvals", icon: CircleCheck, label: "Approvals" },
];
const ALL_NAV = [...NAV_TOP, ...NAV_MID];

type BStatus = "Confirmed" | "Pending" | "Cancelled";
interface Booking {
  id: string;
  client: string;
  service: string;
  destination: string;
  pax: number;
  date: string;
  value: number;
  status: BStatus;
}
const SEED_BOOKINGS: Booking[] = [
  { id: "TR-1042", client: "Nordic Travels", service: "Island hopping tour", destination: "Langkawi", pax: 4, date: "12 Oct", value: 1240, status: "Pending" },
  { id: "TR-1041", client: "Baltic Tours", service: "Airport transfer", destination: "Kuala Lumpur", pax: 4, date: "10 Oct", value: 180, status: "Confirmed" },
  { id: "TR-1040", client: "Scandi Voyages", service: "Hotel, 2 rooms", destination: "Genting Highlands", pax: 4, date: "28 Oct", value: 620, status: "Pending" },
  { id: "TR-1039", client: "Fjord Holidays", service: "Desert safari", destination: "Dubai", pax: 6, date: "02 Nov", value: 870, status: "Confirmed" },
  { id: "TR-1038", client: "Nordic Travels", service: "City tour", destination: "Kuala Lumpur", pax: 2, date: "05 Nov", value: 210, status: "Cancelled" },
  { id: "TR-1037", client: "Aurora Trips", service: "Mangrove kayak", destination: "Langkawi", pax: 8, date: "09 Nov", value: 960, status: "Confirmed" },
];
const B_STYLE: Record<BStatus, string> = {
  Confirmed: "bg-emerald-50 text-emerald-700",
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
  initials: string;
  name: string;
  unread: number;
  msgs: Msg[];
}
const SEED_THREADS: Thread[] = [
  {
    id: "nt",
    initials: "NT",
    name: "Nordic Travels",
    unread: 1,
    msgs: [
      { from: "them", text: "Hej! Anything fun for 4 adults in Langkawi on the 12th?", at: "10:01" },
      { from: "ai", text: "Yes! I'd recommend the Langkawi island-hopping tour. 6 seats left, $310 per person.", at: "10:03" },
    ],
  },
  {
    id: "bt",
    initials: "BT",
    name: "Baltic Tours",
    unread: 0,
    msgs: [
      { from: "them", text: "4 guests landing KLIA 06:40 Friday, can you pick them up?", at: "09:38" },
      { from: "ai", text: "Confirmed! Kuala Lumpur airport transfer for 4 guests. Driver Hafiz, Gate 3.", at: "09:41" },
    ],
  },
  {
    id: "sv",
    initials: "SV",
    name: "Scandi Voyages",
    unread: 1,
    msgs: [
      { from: "them", text: "Two rooms in Genting on the 28th, close to the cable car please.", at: "Yesterday" },
      { from: "ai", text: "I'll get our team to hold two rooms in Genting.", at: "Yesterday" },
    ],
  },
];

type CallStatus = "Missed" | "Answered" | "Called back";
interface Call {
  id: string;
  name: string;
  number: string;
  at: string;
  length: string;
  status: CallStatus;
}
const SEED_CALLS: Call[] = [
  { id: "c1", name: "Fjord Holidays", number: "+47 912 44 018", at: "10:12", length: "—", status: "Missed" },
  { id: "c2", name: "Baltic Tours", number: "+371 2 611 9032", at: "09:20", length: "4:12", status: "Answered" },
  { id: "c3", name: "Aurora Trips", number: "+358 40 551 2210", at: "08:47", length: "—", status: "Missed" },
  { id: "c4", name: "Nordic Travels", number: "+46 70 188 4410", at: "Yesterday", length: "7:58", status: "Answered" },
];

interface Pkg {
  id: string;
  name: string;
  place: string;
  nights: number;
  price: number;
  live: boolean;
}
const SEED_PACKAGES: Pkg[] = [
  { id: "p1", name: "Island hopping day", place: "Langkawi", nights: 0, price: 310, live: true },
  { id: "p2", name: "Highlands escape", place: "Genting Highlands", nights: 2, price: 540, live: true },
  { id: "p3", name: "City and towers", place: "Kuala Lumpur", nights: 3, price: 690, live: true },
  { id: "p4", name: "Desert and dhow", place: "Dubai", nights: 4, price: 1290, live: false },
  { id: "p5", name: "Bosphorus weekend", place: "Istanbul", nights: 2, price: 760, live: true },
  { id: "p6", name: "Mangrove and beach", place: "Langkawi", nights: 3, price: 820, live: true },
];

const QUOTE_SERVICES = [
  { name: "Airport transfer", unit: 45, per: "pax" },
  { name: "Island hopping tour", unit: 310, per: "pax" },
  { name: "Hotel room", unit: 140, per: "night" },
  { name: "Desert safari", unit: 145, per: "pax" },
] as const;

interface Transfer {
  id: string;
  time: string;
  route: string;
  guests: string;
  pax: number;
  driver: string;
}
const DRIVERS = ["Unassigned", "Hafiz", "Daniel", "Ravi", "Aiman"];
const SEED_TRANSFERS: Transfer[] = [
  { id: "x1", time: "06:40", route: "KLIA → Pavilion Hotel", guests: "Baltic Tours", pax: 4, driver: "Hafiz" },
  { id: "x2", time: "09:15", route: "Langkawi jetty → Meritus", guests: "Nordic Travels", pax: 4, driver: "Unassigned" },
  { id: "x3", time: "13:00", route: "KL Sentral → Genting", guests: "Scandi Voyages", pax: 4, driver: "Unassigned" },
  { id: "x4", time: "18:30", route: "DXB → Marina hotel", guests: "Fjord Holidays", pax: 6, driver: "Ravi" },
];

interface Supplier {
  id: string;
  name: string;
  kind: string;
  city: string;
  rating: number;
  preferred: boolean;
}
const SEED_SUPPLIERS: Supplier[] = [
  { id: "s1", name: "Island Hop Co.", kind: "Tours", city: "Langkawi", rating: 4.8, preferred: true },
  { id: "s2", name: "Hafiz Transport", kind: "Transfers", city: "Kuala Lumpur", rating: 4.9, preferred: true },
  { id: "s3", name: "Skyway Genting", kind: "Activities", city: "Genting Highlands", rating: 4.5, preferred: false },
  { id: "s4", name: "Sand Dune Safaris", kind: "Tours", city: "Dubai", rating: 4.6, preferred: false },
  { id: "s5", name: "Golden Horn Hotels", kind: "Hotels", city: "Istanbul", rating: 4.3, preferred: false },
];

interface HotelRow {
  id: string;
  name: string;
  city: string;
  rooms: number;
  rate: number;
}
const SEED_HOTELS: HotelRow[] = [
  { id: "h1", name: "Meritus Pelangi", city: "Langkawi", rooms: 7, rate: 175 },
  { id: "h2", name: "Pavilion Hotel", city: "Kuala Lumpur", rooms: 12, rate: 160 },
  { id: "h3", name: "Resorts World", city: "Genting Highlands", rooms: 2, rate: 140 },
  { id: "h4", name: "Marina Bay Suites", city: "Dubai", rooms: 5, rate: 230 },
  { id: "h5", name: "Pera Palace", city: "Istanbul", rooms: 0, rate: 210 },
];

type IStatus = "Draft" | "Sent" | "Paid";
interface Invoice {
  id: string;
  client: string;
  amount: number;
  due: string;
  status: IStatus;
}
const SEED_INVOICES: Invoice[] = [
  { id: "INV-311", client: "Nordic Travels", amount: 1240, due: "15 Oct", status: "Draft" },
  { id: "INV-310", client: "Scandi Voyages", amount: 620, due: "20 Oct", status: "Sent" },
  { id: "INV-309", client: "Fjord Holidays", amount: 870, due: "25 Oct", status: "Sent" },
  { id: "INV-308", client: "Baltic Tours", amount: 180, due: "08 Oct", status: "Paid" },
  { id: "INV-307", client: "Aurora Trips", amount: 960, due: "01 Oct", status: "Paid" },
];
const I_STYLE: Record<IStatus, string> = {
  Draft: "bg-slate-100 text-slate-600",
  Sent: "bg-violet-100 text-violet-700",
  Paid: "bg-emerald-50 text-emerald-700",
};

interface Guide {
  id: string;
  title: string;
  place: string;
  days: string[];
}
const GUIDES: Guide[] = [
  { id: "g1", title: "Langkawi in 3 days", place: "Langkawi", days: ["Arrive, sunset cruise from Kuah jetty", "Island hopping: Dayang Bunting, Beras Basah, eagle feeding", "Mangrove kayak in Kilim, cable car at dusk"] },
  { id: "g2", title: "Kuala Lumpur long weekend", place: "Kuala Lumpur", days: ["Petronas Towers and KLCC park", "Batu Caves in the morning, Chinatown food walk", "Day trip to Genting Highlands"] },
  { id: "g3", title: "Dubai first timers", place: "Dubai", days: ["Old Dubai, abra ride, souks", "Desert safari with dinner", "Burj Khalifa and the Dubai Mall fountains", "Beach day at Kite Beach"] },
  { id: "g4", title: "Istanbul two days", place: "Istanbul", days: ["Hagia Sophia, Blue Mosque, Grand Bazaar", "Bosphorus cruise, Galata, Karaköy cafés"] },
];

type AStatus = "Waiting" | "Approved" | "Rejected";
interface Approval {
  id: string;
  title: string;
  by: string;
  status: AStatus;
}
const SEED_APPROVALS: Approval[] = [
  { id: "a1", title: "10% discount for Aurora Trips (8 pax)", by: "Sales · Aiman", status: "Waiting" },
  { id: "a2", title: "Refund TR-1038, city tour cancelled", by: "Nordic Travels", status: "Waiting" },
  { id: "a3", title: "Add Golden Horn Hotels as a supplier", by: "Ops · Daniel", status: "Waiting" },
  { id: "a4", title: "Late checkout for Baltic Tours", by: "Front desk", status: "Approved" },
];

/* ─────────────────────────── shared bits ─────────────────────────── */

function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-full border border-violet-100 bg-white p-1">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
          className={cn("h-8 rounded-full px-3.5 text-[13px] font-semibold transition-colors", value === o ? "bg-violet-600 text-white" : "text-slate-500 hover:text-violet-700")}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="rounded-2xl border border-dashed border-violet-200 px-6 py-10 text-center text-sm text-slate-500">{text}</p>;
}

function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", on ? "bg-violet-600" : "bg-slate-200")}
    >
      <span className={cn("absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform", on && "translate-x-5")} />
    </button>
  );
}

const btnPrimary = "inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-violet-600 px-4 text-sm font-bold text-white transition-transform active:scale-95 disabled:opacity-40";
const btnGhost = "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-violet-100 bg-white px-4 text-sm font-semibold text-slate-600 hover:bg-violet-50 disabled:opacity-40";
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
type Toast = (t: string) => void;

/* ─────────────────────────── views ─────────────────────────── */

function Overview({ year }: { year: Year }) {
  const [hoverBar, setHoverBar] = React.useState<number | null>(null);
  const on = useMounted();
  const d = DATA[year];
  const prev = DATA["2025"];
  const totalServices = d.services.reduce((a, s) => a + s.count, 0);
  const destTotal = d.destinations.reduce((a, s) => a + s.count, 0);
  const maxMonth = Math.max(...d.months, ...prev.months, 1);
  return (
    <div className="mt-6 grid gap-5 xl:grid-cols-2">
      {/* KPIs */}
      <div className="grid grid-cols-2 gap-5">
        <Stat label="Total Bookings" value={String(d.bookings)} icon={Ticket} />
        <Stat label="Travelers" value={String(d.travelers)} icon={Users} />
        <Stat label="Booking Value" value={d.value} icon={DollarSign} />
        <Stat label="Booking Growth" value={d.growth} icon={TrendingUp} accent note={d.growthNote} />
      </div>

      {/* service mix */}
      <Card>
        <h2 className="font-bold">Bookings by Service</h2>
        <p className="text-xs text-slate-500">Confirmed bookings · {year}</p>
        <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
          <Donut services={d.services} total={totalServices} on={on} />
          <ul className="w-full space-y-3 text-sm">
            {d.services.map((s, i) => (
              <li key={s.name} className="flex items-center gap-3">
                <span className="size-2 rounded-full" style={{ background: ["#6d28d9", "#a855f7", "#c4b5fd", "#ede9fe"][i] }} />
                <span className="flex-1 text-slate-600">{s.name}</span>
                <span className="w-8 text-right font-bold">{s.count}</span>
                <span className="w-10 text-right text-xs text-slate-400">
                  {totalServices ? Math.round((s.count / totalServices) * 100) : 0}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      {/* months */}
      <Card>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-bold">Bookings by Month</h2>
            <p className="text-xs text-slate-500">Departures in {year}</p>
          </div>
          <div className="flex gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-violet-600" />{year}</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-violet-300" />2025</span>
          </div>
        </div>
        <div className="relative mt-6 flex h-[150px] items-end justify-between gap-1">
          {d.months.map((v, i) => (
            <div
              key={MONTHS[i]}
              className="relative flex h-full flex-1 flex-col items-center justify-end"
              onMouseEnter={() => setHoverBar(i)}
              onMouseLeave={() => setHoverBar(null)}
            >
              {hoverBar === i && (
                <div className="absolute -top-2 z-10 -translate-y-full rounded-lg bg-[#1e1442] px-2.5 py-1.5 text-[11px] whitespace-nowrap text-white shadow-lg">
                  {MONTHS[i]}: <b>{v}</b> · 2025: {prev.months[i]}
                </div>
              )}
              <div className="relative h-full w-2 overflow-hidden rounded-full bg-violet-100">
                <div
                  className="absolute bottom-0 w-full rounded-full bg-violet-300"
                  style={{ height: on ? `${(prev.months[i] / maxMonth) * 100}%` : 0, transition: `height 700ms ease ${i * 40}ms` }}
                />
                <div
                  className={cn("absolute bottom-0 w-full rounded-full bg-violet-600 transition-[filter]", hoverBar === i && "brightness-125")}
                  style={{ height: on ? `${(v / maxMonth) * 100}%` : 0, transition: `height 900ms cubic-bezier(.22,1,.36,1) ${i * 50}ms` }}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between gap-1 text-[11px] text-slate-500">
          {MONTHS.map((m) => (
            <span key={m} className="flex-1 text-center">{m}</span>
          ))}
        </div>
      </Card>

      {/* destinations */}
      <Card className="xl:row-span-2">
        <h2 className="font-bold">Popular Destinations</h2>
        <p className="text-xs text-slate-500">Share of bookings · {year}</p>
        <div className="mt-4">
          <DotMap destinations={d.destinations} />
        </div>
        <p className="mt-2 text-[11px] text-slate-500">Map zoomed to where your bookings are.</p>
        <div className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {d.destinations.map((x, i) => {
            const pct = destTotal ? x.count / destTotal : 0;
            return (
              <div key={x.name}>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-700">{x.name}</span>
                  <b>{x.count}</b>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-violet-100">
                  <div
                    className="h-full rounded-full bg-violet-600"
                    style={{ width: on ? `${pct * 100}%` : 0, opacity: 1 - i * 0.18, transition: `width 900ms ease ${300 + i * 100}ms` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">{Math.round(pct * 100)}% of bookings</p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* revenue */}
      <Card>
        <h2 className="font-bold">Revenue Overview</h2>
        <p className="text-xs text-slate-500">Bookings recorded, current periods · Europe/Stockholm</p>
        <div className="mt-6 grid grid-cols-3 gap-2">
          {d.revenue.map((r, i) => (
            <Ring key={r.label} {...r} on={on} i={i} />
          ))}
        </div>
      </Card>
    </div>
  );
}

function BookingsView({ bookings, setBookings, query, setQuery, onNew, toast }: {
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  query: string;
  setQuery: (q: string) => void;
  onNew: () => void;
  toast: Toast;
}) {
  const [filter, setFilter] = React.useState<"All" | BStatus>("All");
  const q = query.trim().toLowerCase();
  const rows = bookings.filter((b) => (filter === "All" || b.status === filter) && (!q || `${b.id} ${b.client} ${b.service} ${b.destination}`.toLowerCase().includes(q)));
  const set = (id: string, status: BStatus) => {
    setBookings((all) => all.map((b) => (b.id === id ? { ...b, status } : b)));
    toast(`${id} ${status.toLowerCase()}`);
  };
  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Seg label="Status" value={filter} options={["All", "Confirmed", "Pending", "Cancelled"] as const} onChange={setFilter} />
        {q && (
          <button type="button" onClick={() => setQuery("")} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-violet-100 px-3 text-sm text-violet-700">
            “{query}” <X className="size-3.5" />
          </button>
        )}
        <button type="button" onClick={onNew} className={cn(btnPrimary, "ml-auto")}>
          <Plus className="size-4" /> New booking
        </button>
      </div>
      <Card className="overflow-hidden p-0">
        <ul className="divide-y divide-violet-50">
          {rows.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                <MapPin className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">
                  {b.client} <span className="text-xs font-normal text-slate-400">{b.id}</span>
                </p>
                <p className="truncate text-xs text-slate-500">
                  {b.service} · {b.destination} · {b.pax} pax · {b.date}
                </p>
              </div>
              <span className="w-16 text-right font-extrabold tabular-nums">{usd(b.value)}</span>
              <span className={cn("w-24 rounded-full px-2.5 py-1 text-center text-xs font-semibold", B_STYLE[b.status])}>{b.status}</span>
              <span className="flex gap-1.5">
                <button type="button" disabled={b.status === "Confirmed"} onClick={() => set(b.id, "Confirmed")} aria-label={`Confirm ${b.id}`} className="flex size-8 items-center justify-center rounded-full border border-violet-100 text-emerald-600 hover:bg-emerald-50 disabled:opacity-30">
                  <Check className="size-4" />
                </button>
                <button type="button" disabled={b.status === "Cancelled"} onClick={() => set(b.id, "Cancelled")} aria-label={`Cancel ${b.id}`} className="flex size-8 items-center justify-center rounded-full border border-violet-100 text-slate-500 hover:bg-slate-100 disabled:opacity-30">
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
      </Card>
    </div>
  );
}

const AUTO_REPLIES = [
  "Thanks! I have sent the details and a payment link to your WhatsApp.",
  "Noted. A team member will confirm the final price within 10 minutes.",
  "Done, the booking is on hold for 24 hours.",
];

function InboxView({ threads, setThreads, initial }: { threads: Thread[]; setThreads: React.Dispatch<React.SetStateAction<Thread[]>>; initial: string }) {
  const [activeId, setActiveId] = React.useState(initial);
  const [draft, setDraft] = React.useState("");
  const [aiOn, setAiOn] = React.useState(true);
  const [typing, setTyping] = React.useState(false);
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
    if (!aiOn) return;
    setTyping(true);
    timers.current.push(
      window.setTimeout(() => {
        setTyping(false);
        push(id, { from: "ai", text: AUTO_REPLIES[active.msgs.length % AUTO_REPLIES.length], at: "now" });
      }, 1300),
    );
  };
  return (
    <Card className="mt-6 grid overflow-hidden p-0 md:grid-cols-[260px_1fr]">
      <ul className="max-h-[210px] overflow-y-auto border-b border-violet-100 md:max-h-none md:border-r md:border-b-0">
        {threads.map((t) => (
          <li key={t.id}>
            <button type="button" aria-current={t.id === active?.id ? "true" : undefined} onClick={() => open(t.id)} className={cn("flex w-full gap-3 px-4 py-3.5 text-left", t.id === active?.id ? "bg-violet-50" : "hover:bg-violet-50/50")}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-600">{t.initials}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold">{t.name}</span>
                  {t.unread > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">{t.unread}</span>}
                </span>
                <span className="block truncate text-xs text-slate-500">{t.msgs[t.msgs.length - 1]?.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex h-[470px] flex-col">
        <div className="flex items-center gap-3 border-b border-violet-100 px-5 py-3">
          <p className="font-bold">{active?.name}</p>
          <span className="ml-auto text-xs text-slate-500">AI auto-reply</span>
          <Toggle on={aiOn} onClick={() => setAiOn((v) => !v)} label="AI auto-reply" />
        </div>
        <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto bg-[#f8f7fd] p-5">
          {active?.msgs.map((m, i) => (
            <div key={i} className={cn("flex", m.from === "them" ? "justify-start" : "justify-end")}>
              <div className={cn("max-w-[78%] rounded-2xl px-3.5 py-2 text-sm", m.from === "them" && "rounded-bl-md bg-white", m.from === "ai" && "rounded-br-md bg-violet-100 text-[#1e1442]", m.from === "me" && "rounded-br-md bg-violet-600 text-white")}>
                {m.from === "ai" && (
                  <span className="mb-0.5 flex items-center gap-1 text-[11px] font-bold text-violet-700">
                    <Sparkles className="size-3" /> AI agent
                  </span>
                )}
                {m.text}
                <span className={cn("mt-0.5 block text-right text-[10px]", m.from === "me" ? "text-white/60" : "text-slate-400")}>{m.at}</span>
              </div>
            </div>
          ))}
          {typing && <p className="text-right text-xs text-violet-600">AI agent is writing…</p>}
        </div>
        <form onSubmit={send} className="flex gap-2 border-t border-violet-100 p-3">
          <label htmlFor="tv-reply" className="sr-only">
            Reply
          </label>
          <input id="tv-reply" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a reply" className="h-11 min-w-0 flex-1 rounded-full border border-violet-100 bg-white px-4 text-sm outline-none focus:border-violet-400" />
          <button type="submit" aria-label="Send" disabled={!draft.trim()} className="flex size-11 items-center justify-center rounded-full bg-violet-600 text-white disabled:opacity-40">
            <Send className="size-4" />
          </button>
        </form>
      </div>
    </Card>
  );
}

function CallsView({ toast }: { toast: Toast }) {
  const [calls, setCalls] = React.useState(SEED_CALLS);
  const [filter, setFilter] = React.useState<"All" | "Missed">("All");
  const [dialing, setDialing] = React.useState<string | null>(null);
  const timer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const rows = calls.filter((c) => filter === "All" || c.status === "Missed");
  const callBack = (c: Call) => {
    setDialing(c.id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setDialing(null);
      setCalls((all) => all.map((x) => (x.id === c.id ? { ...x, status: "Called back" } : x)));
      toast(`Called ${c.name} back`);
    }, 1600);
  };
  const missed = calls.filter((c) => c.status === "Missed").length;
  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Seg label="Show" value={filter} options={["All", "Missed"] as const} onChange={setFilter} />
        <span className="text-sm text-slate-500">{missed ? `${missed} missed ${missed === 1 ? "call" : "calls"} to return` : "Every call returned"}</span>
      </div>
      <Card className="p-0">
        <ul className="divide-y divide-violet-50">
          {rows.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <span className={cn("flex size-10 items-center justify-center rounded-full", c.status === "Missed" ? "bg-rose-50 text-rose-600" : "bg-violet-100 text-violet-600")}>
                <Phone className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{c.name}</p>
                <p className="text-xs text-slate-500">
                  {c.number} · {c.at} · {c.length}
                </p>
              </div>
              <span className={cn("text-xs font-semibold", c.status === "Missed" ? "text-rose-600" : c.status === "Called back" ? "text-emerald-600" : "text-slate-500")}>{c.status}</span>
              <button type="button" disabled={dialing !== null} onClick={() => callBack(c)} className={c.status === "Missed" ? btnPrimary : btnGhost}>
                {dialing === c.id ? "Calling…" : "Call back"}
              </button>
            </li>
          ))}
        </ul>
        {rows.length === 0 && (
          <div className="p-5">
            <Empty text="No missed calls." />
          </div>
        )}
      </Card>
    </div>
  );
}

function PackagesView({ toast }: { toast: Toast }) {
  const [pkgs, setPkgs] = React.useState(SEED_PACKAGES);
  const [filter, setFilter] = React.useState<"All" | "Live" | "Hidden">("All");
  const rows = pkgs.filter((p) => filter === "All" || (filter === "Live" ? p.live : !p.live));
  const toggle = (p: Pkg) => {
    setPkgs((all) => all.map((x) => (x.id === p.id ? { ...x, live: !x.live } : x)));
    toast(`${p.name} ${p.live ? "hidden" : "is live"}`);
  };
  return (
    <div className="mt-6">
      <Seg label="Show" value={filter} options={["All", "Live", "Hidden"] as const} onChange={setFilter} />
      <div className="mt-5 grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
        {rows.map((p, i) => (
          <Card key={p.id} className={cn("overflow-hidden p-0 transition-opacity", !p.live && "opacity-60")}>
            <div className="h-24 p-5 text-white" style={{ background: `linear-gradient(135deg, ${["#6d28d9", "#7c3aed", "#5b21b6"][i % 3]}, #1e1442)` }}>
              <p className="text-xs text-violet-200">{p.place}</p>
              <p className="mt-1 text-lg font-extrabold">{p.name}</p>
            </div>
            <div className="flex items-center gap-3 p-5">
              <div className="flex-1">
                <p className="text-xl font-extrabold">{usd(p.price)}</p>
                <p className="text-xs text-slate-500">{p.nights ? `${p.nights} nights` : "Day trip"} · per person</p>
              </div>
              <Toggle on={p.live} onClick={() => toggle(p)} label={`${p.name} live`} />
            </div>
          </Card>
        ))}
      </div>
      {rows.length === 0 && (
        <div className="mt-5">
          <Empty text="Nothing here." />
        </div>
      )}
    </div>
  );
}

function QuotesView({ toast }: { toast: Toast }) {
  const [service, setService] = React.useState(0);
  const [qty, setQty] = React.useState(4);
  const [markup, setMarkup] = React.useState(15);
  const [client, setClient] = React.useState("");
  const [saved, setSaved] = React.useState<{ id: number; client: string; label: string; total: number }[]>([]);
  const s = QUOTE_SERVICES[service];
  const base = s.unit * qty;
  const margin = Math.round((base * markup) / 100);
  const total = base + margin;
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const name = client.trim() || "Walk-in client";
    setSaved((all) => [{ id: all.length + 1, client: name, label: `${s.name} × ${qty}`, total }, ...all]);
    setClient("");
    toast(`Quote saved for ${name}`);
  };
  const field = "mt-1.5 h-11 w-full rounded-xl border border-violet-100 bg-white px-3 text-sm outline-none focus:border-violet-400";
  return (
    <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <Card>
        <form onSubmit={save} className="space-y-4">
          <h2 className="font-bold">Build a quote</h2>
          <label className="block text-sm font-semibold">
            Client
            <input value={client} onChange={(e) => setClient(e.target.value)} placeholder="Agency or traveler" className={field} />
          </label>
          <label className="block text-sm font-semibold">
            Service
            <select value={service} onChange={(e) => setService(Number(e.target.value))} className={field}>
              {QUOTE_SERVICES.map((x, i) => (
                <option key={x.name} value={i}>
                  {x.name} ({usd(x.unit)} / {x.per})
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            {s.per === "night" ? "Nights" : "Travelers"}
            <input type="number" min={1} max={60} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(60, Number(e.target.value) || 1)))} className={field} />
          </label>
          <label htmlFor="tv-markup" className="flex justify-between text-sm font-semibold">
            Markup <span className="text-violet-600 tabular-nums">{markup}%</span>
          </label>
          <input id="tv-markup" type="range" min={0} max={40} value={markup} onChange={(e) => setMarkup(Number(e.target.value))} className="w-full accent-violet-600" />
          <div className="rounded-2xl bg-violet-50 p-4 text-sm">
            <p className="flex justify-between">
              <span className="text-slate-500">Cost</span>
              <span className="tabular-nums">{usd(base)}</span>
            </p>
            <p className="mt-1 flex justify-between">
              <span className="text-slate-500">Your margin</span>
              <span className="text-emerald-700 tabular-nums">+{usd(margin)}</span>
            </p>
            <p className="mt-2 flex justify-between border-t border-violet-200 pt-2 text-lg font-extrabold">
              <span>Client pays</span>
              <span className="tabular-nums">{usd(total)}</span>
            </p>
          </div>
          <button type="submit" className={cn(btnPrimary, "h-11 w-full")}>
            Save quote
          </button>
        </form>
      </Card>
      <Card>
        <h2 className="font-bold">Saved quotes</h2>
        {saved.length === 0 ? (
          <div className="mt-4">
            <Empty text="Quotes you save show up here." />
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {saved.map((x) => (
              <li key={x.id} className="flex items-center gap-3 rounded-2xl border border-violet-100 p-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                  <Calculator className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{x.client}</p>
                  <p className="text-xs text-slate-500">{x.label}</p>
                </div>
                <span className="font-extrabold tabular-nums">{usd(x.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function TransfersView({ toast }: { toast: Toast }) {
  const [rows, setRows] = React.useState(SEED_TRANSFERS);
  const assign = (id: string, driver: string) => {
    setRows((all) => all.map((t) => (t.id === id ? { ...t, driver } : t)));
    if (driver !== "Unassigned") toast(`${driver} assigned`);
  };
  const open = rows.filter((t) => t.driver === "Unassigned").length;
  return (
    <div className="mt-6 space-y-5">
      <p className="text-sm text-slate-500">{open ? `${open} ${open === 1 ? "transfer needs" : "transfers need"} a driver today` : "Every transfer today has a driver."}</p>
      <ol className="space-y-3">
        {rows.map((t) => (
          <li key={t.id}>
            <Card className="flex flex-wrap items-center gap-4">
              <span className="w-14 text-lg font-extrabold tabular-nums">{t.time}</span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{t.route}</p>
                <p className="text-xs text-slate-500">
                  {t.guests} · {t.pax} guests
                </p>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <span className="sr-only">Driver for {t.route}</span>
                <Users className="size-4 text-slate-400" />
                <select value={t.driver} onChange={(e) => assign(t.id, e.target.value)} className={cn("h-9 rounded-full border px-3 text-sm outline-none", t.driver === "Unassigned" ? "border-amber-300 bg-amber-50 text-amber-800" : "border-violet-100 bg-white")}>
                  {DRIVERS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
            </Card>
          </li>
        ))}
      </ol>
    </div>
  );
}

function SuppliersView({ toast }: { toast: Toast }) {
  const [rows, setRows] = React.useState(SEED_SUPPLIERS);
  const kinds = ["All", ...Array.from(new Set(SEED_SUPPLIERS.map((s) => s.kind)))];
  const [kind, setKind] = React.useState("All");
  const star = (s: Supplier) => {
    setRows((all) => all.map((x) => (x.id === s.id ? { ...x, preferred: !x.preferred } : x)));
    toast(s.preferred ? `${s.name} removed from preferred` : `${s.name} is now preferred`);
  };
  const list = rows.filter((s) => kind === "All" || s.kind === kind).sort((a, b) => Number(b.preferred) - Number(a.preferred));
  return (
    <div className="mt-6">
      <Seg label="Type" value={kind} options={kinds} onChange={setKind} />
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {list.map((s) => (
          <Card key={s.id} className="flex items-center gap-4">
            <span className="flex size-11 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
              <Briefcase className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{s.name}</p>
              <p className="text-xs text-slate-500">
                {s.kind} · {s.city} · ★ {s.rating}
              </p>
            </div>
            <button type="button" aria-pressed={s.preferred} aria-label={`Preferred: ${s.name}`} onClick={() => star(s)} className={cn("flex size-10 items-center justify-center rounded-full border transition-colors", s.preferred ? "border-amber-200 bg-amber-50 text-amber-500" : "border-violet-100 text-slate-300 hover:text-amber-400")}>
              <Star className={cn("size-4", s.preferred && "fill-current")} />
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}

function HotelsView({ toast }: { toast: Toast }) {
  const [hotels, setHotels] = React.useState(SEED_HOTELS);
  const hold = (h: HotelRow) => {
    if (!h.rooms) return;
    setHotels((all) => all.map((x) => (x.id === h.id ? { ...x, rooms: x.rooms - 1 } : x)));
    toast(`Room held at ${h.name}`);
  };
  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      {hotels.map((h) => (
        <Card key={h.id} className="flex items-center gap-4">
          <span className="flex size-11 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
            <Hotel className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">{h.name}</p>
            <p className="text-xs text-slate-500">
              {h.city} · {usd(h.rate)} / night
            </p>
            <p className={cn("mt-1 text-xs font-semibold", h.rooms === 0 ? "text-rose-600" : h.rooms < 4 ? "text-amber-700" : "text-emerald-700")}>{h.rooms === 0 ? "Sold out" : `${h.rooms} rooms left`}</p>
          </div>
          <button type="button" disabled={!h.rooms} onClick={() => hold(h)} className={btnPrimary}>
            Hold room
          </button>
        </Card>
      ))}
    </div>
  );
}

function InvoicesView({ toast }: { toast: Toast }) {
  const [rows, setRows] = React.useState(SEED_INVOICES);
  const [filter, setFilter] = React.useState<"All" | IStatus>("All");
  const set = (inv: Invoice, status: IStatus) => {
    setRows((all) => all.map((x) => (x.id === inv.id ? { ...x, status } : x)));
    toast(status === "Sent" ? `${inv.id} sent to ${inv.client}` : `${inv.id} marked paid`);
  };
  const outstanding = rows.filter((r) => r.status !== "Paid").reduce((a, r) => a + r.amount, 0);
  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Seg label="Status" value={filter} options={["All", "Draft", "Sent", "Paid"] as const} onChange={setFilter} />
        <span className="ml-auto text-sm text-slate-500">
          Outstanding <b className="text-[#1e1442]">{usd(outstanding)}</b>
        </span>
      </div>
      <Card className="p-0">
        <ul className="divide-y divide-violet-50">
          {rows
            .filter((r) => filter === "All" || r.status === filter)
            .map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{r.client}</p>
                  <p className="text-xs text-slate-500">
                    {r.id} · due {r.due}
                  </p>
                </div>
                <span className="font-extrabold tabular-nums">{usd(r.amount)}</span>
                <span className={cn("w-16 rounded-full px-2.5 py-1 text-center text-xs font-semibold", I_STYLE[r.status])}>{r.status}</span>
                <span className="flex w-[110px] justify-end">
                  {r.status === "Draft" && (
                    <button type="button" onClick={() => set(r, "Sent")} className={btnPrimary}>
                      <Send className="size-3.5" /> Send
                    </button>
                  )}
                  {r.status === "Sent" && (
                    <button type="button" onClick={() => set(r, "Paid")} className={btnGhost}>
                      Mark paid
                    </button>
                  )}
                </span>
              </li>
            ))}
        </ul>
      </Card>
    </div>
  );
}

function PaymentsView({ bookings, toast }: { bookings: Booking[]; toast: Toast }) {
  const [received, setReceived] = React.useState<Record<string, boolean>>({ "TR-1041": true, "TR-1039": true, "TR-1037": true });
  const live = bookings.filter((b) => b.status !== "Cancelled");
  const got = live.filter((b) => received[b.id]).reduce((a, b) => a + b.value, 0);
  const due = live.filter((b) => !received[b.id]).reduce((a, b) => a + b.value, 0);
  const pct = got + due ? got / (got + due) : 0;
  const mark = (b: Booking) => {
    setReceived((r) => ({ ...r, [b.id]: true }));
    toast(`${usd(b.value)} received from ${b.client}`);
  };
  return (
    <div className="mt-6 space-y-5">
      <div className="grid gap-5 sm:grid-cols-3">
        <Stat label="Received" value={usd(got)} icon={DollarSign} accent />
        <Stat label="Waiting" value={usd(due)} icon={CreditCard} />
        <Card>
          <p className="text-[13px] text-slate-500">Collected</p>
          <p className="mt-4 text-[28px] leading-none font-extrabold">{Math.round(pct * 100)}%</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-violet-100">
            <div className="h-full rounded-full bg-violet-600 transition-[width] duration-700" style={{ width: `${pct * 100}%` }} />
          </div>
        </Card>
      </div>
      <Card className="p-0">
        <ul className="divide-y divide-violet-50">
          {live.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-bold">{b.client}</p>
                <p className="text-xs text-slate-500">
                  {b.id} · {b.service}
                </p>
              </div>
              <span className="font-extrabold tabular-nums">{usd(b.value)}</span>
              {received[b.id] ? (
                <span className="inline-flex w-[130px] items-center justify-end gap-1 text-sm font-semibold text-emerald-700">
                  <Check className="size-4" /> Received
                </span>
              ) : (
                <span className="flex w-[130px] justify-end">
                  <button type="button" onClick={() => mark(b)} className={btnPrimary}>
                    Mark received
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function GuidesView({ toast }: { toast: Toast }) {
  const [open, setOpen] = React.useState<string | null>("g1");
  const [find, setFind] = React.useState("");
  const q = find.trim().toLowerCase();
  const list = GUIDES.filter((g) => !q || `${g.title} ${g.place} ${g.days.join(" ")}`.toLowerCase().includes(q));
  return (
    <div className="mt-6 space-y-4">
      <label className="relative block max-w-sm">
        <span className="sr-only">Search itineraries</span>
        <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
        <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search itineraries" className="h-11 w-full rounded-full border border-violet-100 bg-white pr-4 pl-10 text-sm outline-none focus:border-violet-400" />
      </label>
      {list.map((g) => {
        const isOpen = open === g.id;
        return (
          <Card key={g.id} className="p-0">
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : g.id)} className="flex w-full items-center gap-4 p-5 text-left">
              <span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                <BookOpen className="size-4" />
              </span>
              <span className="flex-1">
                <span className="block font-bold">{g.title}</span>
                <span className="text-xs text-slate-500">
                  {g.place} · {g.days.length} days
                </span>
              </span>
              <ChevronDown className={cn("size-5 text-slate-400 transition-transform", isOpen && "rotate-180")} />
            </button>
            {isOpen && (
              <div className="border-t border-violet-50 px-5 pt-4 pb-5">
                <ol className="space-y-2.5">
                  {g.days.map((d, i) => (
                    <li key={i} className="flex gap-3 text-sm">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-violet-600 text-[11px] font-bold text-white">{i + 1}</span>
                      <span className="pt-0.5 text-slate-700">{d}</span>
                    </li>
                  ))}
                </ol>
                <button type="button" onClick={() => toast(`${g.title} sent on WhatsApp`)} className={cn(btnGhost, "mt-4")}>
                  <Send className="size-3.5" /> Share on WhatsApp
                </button>
              </div>
            )}
          </Card>
        );
      })}
      {list.length === 0 && <Empty text="No itinerary matches." />}
    </div>
  );
}

function ApprovalsView({ items, setItems, toast }: { items: Approval[]; setItems: React.Dispatch<React.SetStateAction<Approval[]>>; toast: Toast }) {
  const [filter, setFilter] = React.useState<"Waiting" | "Done">("Waiting");
  const rows = items.filter((a) => (filter === "Waiting" ? a.status === "Waiting" : a.status !== "Waiting"));
  const decide = (a: Approval, status: AStatus) => {
    setItems((all) => all.map((x) => (x.id === a.id ? { ...x, status } : x)));
    toast(status === "Waiting" ? "Moved back to waiting" : `${status}: ${a.title}`);
  };
  return (
    <div className="mt-6">
      <Seg label="Show" value={filter} options={["Waiting", "Done"] as const} onChange={setFilter} />
      <ul className="mt-5 space-y-3">
        {rows.map((a) => (
          <li key={a.id}>
            <Card className="flex flex-wrap items-center gap-4">
              <span className={cn("flex size-10 items-center justify-center rounded-full", a.status === "Approved" ? "bg-emerald-50 text-emerald-600" : a.status === "Rejected" ? "bg-slate-100 text-slate-500" : "bg-amber-50 text-amber-600")}>
                {a.status === "Approved" ? <Check className="size-4" /> : a.status === "Rejected" ? <X className="size-4" /> : <Clock className="size-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{a.title}</p>
                <p className="text-xs text-slate-500">{a.by}</p>
              </div>
              {a.status === "Waiting" ? (
                <span className="flex gap-2">
                  <button type="button" onClick={() => decide(a, "Rejected")} className={btnGhost}>
                    Reject
                  </button>
                  <button type="button" onClick={() => decide(a, "Approved")} className={btnPrimary}>
                    Approve
                  </button>
                </span>
              ) : (
                <button type="button" onClick={() => decide(a, "Waiting")} className="text-sm text-slate-500 hover:text-violet-700 hover:underline">
                  Undo
                </button>
              )}
            </Card>
          </li>
        ))}
      </ul>
      {rows.length === 0 && (
        <div className="mt-5">
          <Empty text="All clear." />
        </div>
      )}
    </div>
  );
}

function NewBookingDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (b: Omit<Booking, "id" | "status">) => void }) {
  const [client, setClient] = React.useState("");
  const [pkg, setPkg] = React.useState(0);
  const [pax, setPax] = React.useState(2);
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    ref.current?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const p = SEED_PACKAGES[pkg];
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.trim()) return;
    onCreate({ client: client.trim(), service: p.name, destination: p.place, pax, date: "Next week", value: p.price * pax });
  };
  const field = "mt-1.5 h-11 w-full rounded-xl border border-violet-100 bg-[#f8f7fd] px-3 text-sm outline-none focus:border-violet-400";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-[#1e1442]/40 backdrop-blur-sm" />
      <form role="dialog" aria-modal="true" aria-labelledby="tv-new" onSubmit={submit} className="relative w-full max-w-md rounded-[26px] bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="tv-new" className="text-xl font-extrabold">
            New booking
          </h2>
          <button type="button" aria-label="Close" onClick={onClose} className="flex size-9 items-center justify-center rounded-full hover:bg-violet-50">
            <X className="size-4" />
          </button>
        </div>
        <label className="mt-5 block text-sm font-semibold">
          Client
          <input ref={ref} value={client} onChange={(e) => setClient(e.target.value)} placeholder="Agency or traveler" className={field} />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          Package
          <select value={pkg} onChange={(e) => setPkg(Number(e.target.value))} className={field}>
            {SEED_PACKAGES.map((x, i) => (
              <option key={x.id} value={i}>
                {x.name}, {x.place}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-4 block text-sm font-semibold">
          Travelers
          <input type="number" min={1} max={40} value={pax} onChange={(e) => setPax(Math.max(1, Math.min(40, Number(e.target.value) || 1)))} className={field} />
        </label>
        <p className="mt-5 flex justify-between rounded-xl bg-violet-50 px-4 py-3 text-sm">
          <span>Total</span>
          <b className="text-violet-700 tabular-nums">{usd(p.price * pax)}</b>
        </p>
        <button type="submit" disabled={!client.trim()} className={cn(btnPrimary, "mt-5 h-12 w-full")}>
          Create booking
        </button>
      </form>
    </div>
  );
}

/* ─────────────────────────── component ─────────────────────────── */

export interface TravelDashboardProps {
  agencyName?: string;
  ownerName?: string;
  className?: string;
}

/** A violet travel-agency workspace with 13 working sections: dashboard, bookings, WhatsApp inbox, calls, packages, quotes, transfers, suppliers, hotels, invoices, payments, itineraries and approvals. */
export function TravelDashboard({ ownerName = "Safwan", className }: TravelDashboardProps) {
  const [year, setYear] = React.useState<Year>("2026");
  const [view, setView] = React.useState<ViewId>("dashboard");
  const [bookings, setBookings] = React.useState(SEED_BOOKINGS);
  const [threads, setThreads] = React.useState(SEED_THREADS);
  const [approvals, setApprovals] = React.useState(SEED_APPROVALS);
  const [thread, setThread] = React.useState(SEED_THREADS[0].id);
  const [query, setQuery] = React.useState("");
  const [dialog, setDialog] = React.useState(false);
  const [bell, setBell] = React.useState(false);
  const [toasts, setToasts] = React.useState<{ id: number; text: string }[]>([]);
  const seq = React.useRef(0);
  const d = DATA[year];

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
  const openThread = (id: string) => {
    setThread(id);
    setThreads((all) => all.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
    go("inbox");
  };
  const create = (b: Omit<Booking, "id" | "status">) => {
    const n = Math.max(...bookings.map((x) => Number(x.id.slice(3)))) + 1;
    setBookings((all) => [{ ...b, id: `TR-${n}`, status: "Pending" }, ...all]);
    setDialog(false);
    setQuery("");
    go("bookings");
    toast(`TR-${n} created for ${b.client}`);
  };
  const onSearch = (q: string) => {
    setQuery(q);
    if (q && view !== "bookings") setView("bookings");
  };

  const unread = threads.reduce((a, t) => a + t.unread, 0);
  const waiting = approvals.filter((a) => a.status === "Waiting").length;
  const label = ALL_NAV.find((n) => n.id === view)?.label ?? "Dashboard";

  const railButton = (n: (typeof ALL_NAV)[number]) => (
    <button
      key={n.id}
      type="button"
      title={n.label}
      aria-label={n.label}
      aria-current={view === n.id ? "page" : undefined}
      onClick={() => go(n.id)}
      className={cn(
        "group relative flex size-11 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-violet-50 hover:text-violet-700",
        view === n.id && "bg-violet-100 text-violet-700",
      )}
    >
      {view === n.id && <span className="absolute -left-[18px] h-6 w-[3px] rounded-r bg-violet-600" />}
      <n.icon className="size-[18px]" />
      {((n.id === "inbox" && unread > 0) || (n.id === "approvals" && waiting > 0)) && <span className="absolute top-2 right-2 size-2 rounded-full bg-violet-600 ring-2 ring-white" />}
      <span className="pointer-events-none absolute left-full z-20 ml-3 rounded-lg bg-[#1e1442] px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
        {n.label}
      </span>
    </button>
  );

  return (
    <div className={cn("min-h-svh w-full bg-[#f4f2fb] p-3 font-sans text-[#1e1442] sm:p-6", className)}>
      <div className="mx-auto flex max-w-[1560px] overflow-hidden rounded-[28px] bg-[#f8f7fd] shadow-[0_30px_80px_-40px_rgba(76,29,149,0.35)]">
        {/* icon rail */}
        <aside className="hidden w-20 shrink-0 flex-col items-center gap-1 border-r border-violet-100 bg-white py-6 md:flex">
          <span className="mb-5 flex size-11 items-center justify-center rounded-xl bg-violet-600 text-white shadow-lg shadow-violet-300">
            <Plane className="size-5" />
          </span>
          <nav aria-label="Sections" className="flex flex-col items-center gap-1">
            {NAV_TOP.map(railButton)}
            <span className="my-3 h-px w-12 bg-violet-100" />
            {NAV_MID.map(railButton)}
          </nav>
          <button type="button" aria-label="Back to dashboard" title="Back to dashboard" onClick={() => go("dashboard")} className="mt-auto flex size-11 items-center justify-center rounded-xl text-slate-500 hover:bg-violet-50">
            <LogOut className="size-[18px]" />
          </button>
        </aside>

        {/* main */}
        <main className="min-w-0 flex-1 p-4 sm:p-7">
          <header className="flex flex-wrap items-center gap-3">
            <h1 className="mr-2 text-[26px] font-extrabold tracking-tight">{label}</h1>
            <label className="relative order-last w-full sm:order-none sm:w-auto sm:flex-1 lg:max-w-[340px]">
              <span className="sr-only">Search bookings</span>
              <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => onSearch(e.target.value)}
                placeholder="Search bookings, travelers…"
                className="h-11 w-full rounded-full border border-violet-100 bg-white pr-4 pl-10 text-sm outline-none placeholder:text-slate-400 focus:border-violet-400"
              />
            </label>
            <div className="ml-auto flex items-center gap-2">
              {view === "dashboard" && (
                <label className="relative">
                  <span className="sr-only">Period</span>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value as Year)}
                    className="h-11 cursor-pointer appearance-none rounded-full border border-violet-100 bg-white pr-10 pl-4 text-sm outline-none focus:border-violet-400"
                  >
                    <option value="2026">This year</option>
                    <option value="2025">Last year</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-slate-500" />
                </label>
              )}
              <div className="relative xl:hidden">
                <button type="button" aria-label="Notifications" aria-expanded={bell} onClick={() => setBell((b) => !b)} className="relative flex size-11 items-center justify-center rounded-full border border-violet-100 bg-white text-slate-600 hover:bg-violet-50">
                  <Bell className="size-4" />
                  {unread + waiting > 0 && <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">{unread + waiting}</span>}
                </button>
              </div>
              <span className="hidden h-11 items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 text-sm font-medium text-orange-700 sm:flex">
                <span className="size-1.5 rounded-full bg-orange-400" /> Demo Mode
              </span>
            </div>
          </header>

          {bell && (
            <div className="mt-3 rounded-2xl border border-violet-100 bg-white p-2 shadow-lg xl:hidden">
              <button type="button" onClick={() => go("inbox")} className="flex w-full items-center gap-3 rounded-xl p-3 text-left text-sm hover:bg-violet-50">
                <MessageCircle className="size-4 text-violet-600" /> {unread ? `${unread} unread WhatsApp ${unread === 1 ? "chat" : "chats"}` : "No unread chats"}
              </button>
              <button type="button" onClick={() => go("approvals")} className="flex w-full items-center gap-3 rounded-xl p-3 text-left text-sm hover:bg-violet-50">
                <CircleCheck className="size-4 text-amber-600" /> {waiting ? `${waiting} ${waiting === 1 ? "approval" : "approvals"} waiting` : "Nothing waiting"}
              </button>
            </div>
          )}

          {/* small screens: the rail becomes a row of tabs */}
          <nav aria-label="Sections" className="-mx-4 mt-5 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:hidden">
            {ALL_NAV.map((n) => (
              <button
                key={n.id}
                type="button"
                aria-current={view === n.id ? "page" : undefined}
                onClick={() => go(n.id)}
                className={cn("flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors", view === n.id ? "bg-violet-600 text-white" : "border border-violet-100 bg-white text-slate-600")}
              >
                <n.icon className="size-4" /> {n.label}
              </button>
            ))}
          </nav>

          <div key={view} className="animate-in fade-in slide-in-from-bottom-1 duration-300">
            {view === "dashboard" && <Overview year={year} />}
            {view === "bookings" && <BookingsView bookings={bookings} setBookings={setBookings} query={query} setQuery={setQuery} onNew={() => setDialog(true)} toast={toast} />}
            {view === "inbox" && <InboxView threads={threads} setThreads={setThreads} initial={thread} />}
            {view === "calls" && <CallsView toast={toast} />}
            {view === "packages" && <PackagesView toast={toast} />}
            {view === "quotes" && <QuotesView toast={toast} />}
            {view === "transfers" && <TransfersView toast={toast} />}
            {view === "suppliers" && <SuppliersView toast={toast} />}
            {view === "hotels" && <HotelsView toast={toast} />}
            {view === "invoices" && <InvoicesView toast={toast} />}
            {view === "payments" && <PaymentsView bookings={bookings} toast={toast} />}
            {view === "guides" && <GuidesView toast={toast} />}
            {view === "approvals" && <ApprovalsView items={approvals} setItems={setApprovals} toast={toast} />}
          </div>
        </main>

        {/* right panel */}
        <aside className="hidden w-[300px] shrink-0 flex-col border-l border-violet-100 bg-white p-6 xl:flex">
          <div className="relative flex items-center justify-between">
            <button type="button" aria-label="Notifications" aria-expanded={bell} onClick={() => setBell((b) => !b)} className="relative text-slate-500 hover:text-violet-700">
              <Bell className="size-5" />
              {unread + waiting > 0 && <span className="absolute -top-2 -right-2 flex size-4 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">{unread + waiting}</span>}
            </button>
            {bell && (
              <div className="absolute top-8 left-0 z-30 w-64 rounded-2xl border border-violet-100 bg-white p-2 shadow-xl">
                <button type="button" onClick={() => go("inbox")} className="flex w-full items-center gap-3 rounded-xl p-3 text-left text-sm hover:bg-violet-50">
                  <MessageCircle className="size-4 text-violet-600" /> {unread ? `${unread} unread WhatsApp ${unread === 1 ? "chat" : "chats"}` : "No unread chats"}
                </button>
                <button type="button" onClick={() => go("approvals")} className="flex w-full items-center gap-3 rounded-xl p-3 text-left text-sm hover:bg-violet-50">
                  <CircleCheck className="size-4 text-amber-600" /> {waiting ? `${waiting} ${waiting === 1 ? "approval" : "approvals"} waiting` : "Nothing waiting"}
                </button>
              </div>
            )}
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" /> WhatsApp <b className="text-violet-600">live</b>
            </span>
          </div>
          <div className="mt-6 flex flex-col items-center text-center">
            <span className="flex size-20 items-center justify-center rounded-full bg-violet-100 text-3xl font-extrabold text-violet-600">{ownerName[0]}</span>
            <p className="mt-3 text-lg font-extrabold">{ownerName}</p>
            <p className="text-sm text-slate-500">Agency owner</p>
            <button
              type="button"
              onClick={() => setDialog(true)}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-violet-600 px-7 text-sm font-bold text-white shadow-lg shadow-violet-300 transition-transform hover:scale-[1.03] active:scale-95"
            >
              <Plus className="size-4" /> New booking
            </button>
            <div className="mt-6 grid w-full grid-cols-2 divide-x divide-violet-100">
              <button type="button" onClick={() => go("bookings")} className="rounded-lg py-1 hover:bg-violet-50">
                <p className="text-xl font-extrabold">{d.value}</p>
                <p className="text-xs text-slate-500">Booking value</p>
              </button>
              <button type="button" onClick={() => go("payments")} className="rounded-lg py-1 hover:bg-violet-50">
                <p className="text-xl font-extrabold">{d.pending}</p>
                <p className="text-xs text-slate-500">Pending payments</p>
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-500">{year}</p>
          </div>
          <div className="mt-8 flex items-center justify-between">
            <h2 className="font-bold">Recent Inquiries</h2>
            <button type="button" onClick={() => go("inbox")} className="text-xs text-slate-500 hover:text-violet-600">
              View all
            </button>
          </div>
          <ul className="mt-4 space-y-2">
            {threads.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => openThread(t.id)} className="flex w-full gap-3 rounded-xl p-1.5 text-left hover:bg-violet-50">
                  <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-600">
                    {t.initials}
                    {t.unread > 0 && <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-violet-600" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-2">
                      <span className="text-sm font-bold">{t.name}</span>
                      <span className="text-[11px] text-slate-400">{t.msgs[t.msgs.length - 1]?.at}</span>
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {t.msgs[t.msgs.length - 1]?.from === "ai" ? "AI: " : ""}
                      {t.msgs[t.msgs.length - 1]?.text}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {dialog && <NewBookingDialog onClose={closeDialog} onCreate={create} />}

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <p key={t.id} className="animate-in fade-in slide-in-from-bottom-2 flex items-center gap-2 rounded-full bg-[#1e1442] px-4 py-2.5 text-sm font-semibold text-white shadow-xl">
            <Check className="size-4 text-violet-300" /> {t.text}
          </p>
        ))}
      </div>
    </div>
  );
}

export default TravelDashboard;
