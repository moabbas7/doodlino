"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, Bot, CalendarCheck, Check, MessageCircle, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Feature {
  id: string;
  icon: LucideIcon;
  title: string;
  text: string;
  visual: () => React.ReactNode;
}

const spring = { type: "spring", stiffness: 260, damping: 26 } as const;

function ChatVisual() {
  const lines = [
    { me: false, t: "Hi! Do you have a slot tomorrow at 5?" },
    { me: true, t: "Yes, 5:00 pm with Dr. Sana is free. Shall I book it?" },
    { me: false, t: "Please do 🙏" },
    { me: true, t: "Booked ✓ You'll get a reminder an hour before." },
  ];
  return (
    <div className="flex h-full flex-col justify-end gap-2 p-5">
      {lines.map((l, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...spring, delay: 0.15 + i * 0.35 }}
          className={cn(
            "max-w-[78%] rounded-2xl px-3.5 py-2 text-sm shadow-sm",
            l.me ? "self-end rounded-br-md bg-[#25d366] text-white" : "self-start rounded-bl-md bg-background",
          )}
        >
          {l.t}
        </motion.div>
      ))}
    </div>
  );
}

function CalendarVisual() {
  const slots = ["9:00", "10:30", "12:00", "2:00", "3:30", "5:00"];
  return (
    <div className="grid h-full grid-cols-3 content-center gap-2.5 p-6">
      {slots.map((s, i) => (
        <motion.div
          key={s}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, delay: 0.05 * i }}
          className={cn(
            "flex h-16 flex-col items-center justify-center rounded-xl border bg-background text-sm font-medium",
            i === 5 && "border-transparent bg-foreground text-background",
          )}
        >
          {s}
          {i === 5 && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ ...spring, delay: 0.6 }} className="mt-1 flex items-center gap-1 text-[11px]">
              <Check className="size-3" /> Booked
            </motion.span>
          )}
        </motion.div>
      ))}
    </div>
  );
}

function AgentVisual() {
  const steps = ["New lead from Instagram", "Asked budget and area", "Matched 3 listings", "Viewing booked for Sat"];
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-6">
      {steps.map((s, i) => (
        <motion.div
          key={s}
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...spring, delay: 0.1 + i * 0.3 }}
          className="flex items-center gap-3 rounded-xl border bg-background px-3.5 py-2.5 text-sm"
        >
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ ...spring, delay: 0.3 + i * 0.3 }}
            className="grid size-6 place-items-center rounded-full bg-foreground text-background"
          >
            <Check className="size-3.5" />
          </motion.span>
          {s}
        </motion.div>
      ))}
    </div>
  );
}

function ReportVisual() {
  const bars = [38, 52, 44, 70, 58, 84, 92];
  return (
    <div className="flex h-full flex-col justify-end p-6">
      <div className="mb-auto">
        <div className="text-sm text-muted-foreground">Revenue this week</div>
        <div className="font-display text-3xl font-bold tracking-tight">Rs 4.2M</div>
      </div>
      <div className="flex h-40 items-end gap-2.5">
        {bars.map((h, i) => (
          <motion.div
            key={i}
            initial={{ height: 0 }}
            animate={{ height: `${h}%` }}
            transition={{ ...spring, delay: i * 0.06 }}
            className={cn("flex-1 rounded-t-lg", i === bars.length - 1 ? "bg-foreground" : "bg-foreground/15")}
          />
        ))}
      </div>
    </div>
  );
}

const FEATURES: Feature[] = [
  { id: "chat", icon: MessageCircle, title: "WhatsApp replies", text: "Answer every message in seconds, day or night.", visual: ChatVisual },
  { id: "book", icon: CalendarCheck, title: "Smart booking", text: "Free slots fill themselves, reminders go out on time.", visual: CalendarVisual },
  { id: "agent", icon: Bot, title: "AI sales agent", text: "Qualifies leads and books viewings on its own.", visual: AgentVisual },
  { id: "report", icon: BarChart3, title: "Live reports", text: "Know today's numbers without opening a spreadsheet.", visual: ReportVisual },
];

/**
 * A feature list beside a live preview. Tabs advance on their own with a progress bar,
 * pause on hover, and each preview plays its own short animation.
 */
export function FeatureTabsShowcase({ interval = 5000, className }: { interval?: number; className?: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % FEATURES.length), interval);
    return () => window.clearTimeout(t);
  }, [active, paused, interval]);

  const Visual = FEATURES[active].visual;
  return (
    <div
      className={cn("grid w-full max-w-5xl gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-center", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div role="tablist" aria-label="Features" className="flex flex-col gap-2">
        {FEATURES.map((f, i) => {
          const on = i === active;
          return (
            <button
              key={f.id}
              role="tab"
              aria-selected={on}
              aria-controls="feature-panel"
              onClick={() => setActive(i)}
              className={cn(
                "relative overflow-hidden rounded-2xl p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                on ? "bg-card shadow-sm ring-1 ring-border" : "hover:bg-muted/60",
              )}
            >
              <div className="flex items-center gap-3">
                <span className={cn("grid size-9 place-items-center rounded-xl transition-colors", on ? "bg-foreground text-background" : "bg-muted text-muted-foreground")}>
                  <f.icon className="size-[18px]" />
                </span>
                <span className="font-semibold">{f.title}</span>
              </div>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.p
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden pl-12 text-sm text-muted-foreground"
                  >
                    <span className="block pt-1.5">{f.text}</span>
                  </motion.p>
                )}
              </AnimatePresence>
              {on && (
                <span className="absolute inset-x-4 bottom-0 h-0.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                  <span
                    key={`${active}-${paused}`}
                    className="block h-full origin-left bg-foreground"
                    style={{ animation: paused ? "none" : `fts-progress ${interval}ms linear forwards`, transform: paused ? "scaleX(1)" : undefined }}
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div id="feature-panel" role="tabpanel" className="relative h-[360px] overflow-hidden rounded-3xl border bg-muted/50">
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle,rgba(0,0,0,0.08)_1px,transparent_1px)] bg-[size:16px_16px] dark:bg-[radial-gradient(circle,rgba(255,255,255,0.08)_1px,transparent_1px)]"
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={FEATURES[active].id}
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-full"
          >
            <Visual />
          </motion.div>
        </AnimatePresence>
      </div>
      <style>{`@keyframes fts-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>
    </div>
  );
}

export default FeatureTabsShowcase;
