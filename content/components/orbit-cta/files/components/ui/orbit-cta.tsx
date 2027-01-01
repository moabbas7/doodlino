"use client";

import { motion } from "motion/react";
import { ArrowRight, Bot, Calendar, CreditCard, FileText, MessageCircle, Package, Users, Zap, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Orbit = { radius: number; duration: number; icons: LucideIcon[]; reverse?: boolean };

const ORBITS: Orbit[] = [
  { radius: 130, duration: 28, icons: [MessageCircle, Calendar, CreditCard] },
  { radius: 210, duration: 40, icons: [Bot, Users, FileText, Package], reverse: true },
];

export interface OrbitCtaProps {
  title?: string;
  description?: string;
  cta?: string;
  href?: string;
  className?: string;
}

/** A call-to-action whose button sits at the centre of slowly turning rings of app icons. */
export function OrbitCta({
  title = "Every tool your team uses, in one orbit.",
  description = "Bookings, payments, chats and stock talk to each other. Set it up once and let the busywork run itself.",
  cta = "Start free",
  href = "#",
  className,
}: OrbitCtaProps) {
  return (
    <section
      className={cn(
        "relative isolate mx-auto flex w-full max-w-5xl flex-col items-center overflow-hidden rounded-[2rem] border bg-card px-6 pt-14 pb-16 text-center",
        className,
      )}
    >
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-xl font-display text-3xl font-bold tracking-tighter text-balance sm:text-5xl"
      >
        {title}
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="mt-4 max-w-md text-pretty text-muted-foreground"
      >
        {description}
      </motion.p>

      <div className="relative mt-10 grid h-[440px] w-full max-w-[460px] place-items-center [mask-image:linear-gradient(to_bottom,black_60%,transparent)]">
        {ORBITS.map((o) => (
          <div
            key={o.radius}
            className="absolute rounded-full border border-dashed border-border"
            style={{ width: o.radius * 2, height: o.radius * 2 }}
          >
            {/* the ring turns; each icon turns the other way so it stays upright */}
            <div
              className="absolute inset-0 motion-safe:animate-[orbit-spin_var(--d)_linear_infinite]"
              style={{ ["--d" as string]: `${o.duration}s`, animationDirection: o.reverse ? "reverse" : "normal" }}
            >
              {o.icons.map((Icon, i) => {
                const a = (i / o.icons.length) * 360;
                return (
                  <div
                    key={i}
                    className="absolute top-1/2 left-1/2"
                    style={{ transform: `rotate(${a}deg) translateX(${o.radius}px) rotate(${-a}deg)` }}
                  >
                    <div
                      className="-mt-6 -ml-6 grid size-12 place-items-center rounded-2xl border bg-background shadow-[0_8px_24px_-10px_rgba(0,0,0,0.35)] motion-safe:animate-[orbit-spin_var(--d)_linear_infinite]"
                      style={{ ["--d" as string]: `${o.duration}s`, animationDirection: o.reverse ? "normal" : "reverse" }}
                    >
                      <Icon className="size-5" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <span aria-hidden="true" className="absolute size-40 rounded-full bg-foreground/10 blur-2xl" />
        <motion.a
          href={href}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          className="group relative z-10 inline-flex h-14 items-center gap-2 rounded-full bg-foreground px-7 font-semibold text-background shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)]"
        >
          <span className="absolute inset-0 rounded-full ring-2 ring-foreground/30 motion-safe:animate-ping" aria-hidden="true" />
          <Zap className="size-4" />
          {cta}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </motion.a>
      </div>
      <style>{`@keyframes orbit-spin{to{transform:rotate(360deg)}}`}</style>
    </section>
  );
}

export default OrbitCta;
