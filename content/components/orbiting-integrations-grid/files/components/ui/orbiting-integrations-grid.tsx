"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Boxes, Cloud, CreditCard, Database, Mail, MessageSquare, Workflow, Zap } from "lucide-react";
import { isValidElement, useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Integration {
  name: string;
  description: string;
  /** An image URL (rendered as <img> with alt text) or any React node, e.g. an inline SVG. */
  logo: string | ReactNode;
  href?: string;
  /** Short label such as "Payments" or "Messaging". */
  category?: string;
}

export interface OrbitingIntegrationsGridProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  integrations?: Integration[];
  /** Content of the centre hub in the orbit. */
  hub?: ReactNode;
  /** How many integrations ride on the orbit rings (the rest only show in the grid). */
  orbitCount?: number;
  cta?: { label: string; href: string };
  className?: string;
}

function Tile({ icon, tone }: { icon: ReactNode; tone: string }) {
  return (
    <span className={cn("grid size-full place-items-center rounded-[inherit] text-white", tone)} aria-hidden>
      {icon}
    </span>
  );
}

const DEFAULT_INTEGRATIONS: Integration[] = [
  { name: "Paybridge", category: "Payments", description: "Sync invoices, refunds and payouts the moment they settle.", logo: <Tile tone="bg-indigo-500" icon={<CreditCard className="size-1/2" />} /> },
  { name: "Chatter", category: "Messaging", description: "Post alerts and approvals into any channel your team watches.", logo: <Tile tone="bg-emerald-500" icon={<MessageSquare className="size-1/2" />} /> },
  { name: "Stackbase", category: "Database", description: "Stream rows from Postgres and MySQL with change capture.", logo: <Tile tone="bg-sky-500" icon={<Database className="size-1/2" />} /> },
  { name: "Postmark Bay", category: "Email", description: "Trigger transactional emails from any workflow step.", logo: <Tile tone="bg-amber-500" icon={<Mail className="size-1/2" />} /> },
  { name: "Nimbus Storage", category: "Cloud", description: "Archive exports and attachments to your own bucket.", logo: <Tile tone="bg-cyan-600" icon={<Cloud className="size-1/2" />} /> },
  { name: "Flowkit", category: "Automation", description: "Chain multi-step automations with retries and branching.", logo: <Tile tone="bg-rose-500" icon={<Workflow className="size-1/2" />} /> },
  { name: "Crate", category: "Inventory", description: "Keep stock levels in sync across every sales channel.", logo: <Tile tone="bg-violet-500" icon={<Boxes className="size-1/2" />} /> },
  { name: "Voltage", category: "Webhooks", description: "Fire signed webhooks to any endpoint in under 50 ms.", logo: <Tile tone="bg-orange-500" icon={<Zap className="size-1/2" />} /> },
];

function Logo({ integration, className }: { integration: Integration; className?: string }) {
  const { logo, name } = integration;
  return (
    <span className={cn("block overflow-hidden rounded-xl", className)}>
      {typeof logo === "string" ? (
        <img src={logo} alt={`${name} logo`} width={48} height={48} className="size-full object-cover" />
      ) : isValidElement(logo) ? (
        <span role="img" aria-label={`${name} logo`} className="block size-full rounded-[inherit]">
          {logo}
        </span>
      ) : (
        <span className="grid size-full place-items-center bg-muted text-sm font-semibold">{name.slice(0, 1)}</span>
      )}
    </span>
  );
}

function Ring({
  items,
  radius,
  duration,
  reverse,
  reduce,
}: {
  items: Integration[];
  radius: number;
  duration: number;
  reverse?: boolean;
  reduce: boolean;
}) {
  const dir = reverse ? -360 : 360;
  return (
    <>
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 rounded-full border border-dashed border-border"
        style={{ width: radius * 2, height: radius * 2, marginLeft: -radius, marginTop: -radius }}
      />
      <motion.div
        aria-hidden
        className="absolute top-1/2 left-1/2 size-0"
        animate={reduce ? undefined : { rotate: dir }}
        transition={{ duration, ease: "linear", repeat: Infinity }}
      >
        {items.map((it, i) => {
          const angle = (i / items.length) * Math.PI * 2 + (reverse ? Math.PI / items.length : 0);
          const x = Math.round(Math.cos(angle) * radius * 100) / 100;
          const y = Math.round(Math.sin(angle) * radius * 100) / 100;
          return (
            <div key={it.name} className="absolute" style={{ transform: `translate(${x}px, ${y}px)` }}>
              <motion.div
                className="-mt-5 -ml-5 size-10 rounded-xl border border-border bg-card p-1 shadow-md sm:-mt-6 sm:-ml-6 sm:size-12"
                animate={reduce ? undefined : { rotate: -dir }}
                transition={{ duration, ease: "linear", repeat: Infinity }}
              >
                <Logo integration={it} className="size-full rounded-lg" />
              </motion.div>
            </div>
          );
        })}
      </motion.div>
    </>
  );
}

/** An integrations section with logos orbiting a central hub and a grid of linked integration cards. */
export default function OrbitingIntegrationsGrid({
  eyebrow = "Integrations",
  title = "Plays nicely with the tools you already use",
  subtitle = "Connect payments, messaging, storage and data in minutes. Every integration is two-way and runs on our audited sync engine.",
  integrations = DEFAULT_INTEGRATIONS,
  hub,
  orbitCount = 8,
  cta = { label: "Browse all 120+ integrations", href: "#integrations" },
  className,
}: OrbitingIntegrationsGridProps) {
  const reduce = useReducedMotion() ?? false;
  const headingId = useId();
  const orbiting = integrations.slice(0, orbitCount);
  const half = Math.ceil(orbiting.length / 2);
  const inner = orbiting.slice(0, half);
  const outer = orbiting.slice(half);

  return (
    <section aria-labelledby={headingId} className={cn("w-full overflow-hidden bg-background px-5 py-16 text-foreground sm:px-8 sm:py-20", className)}>
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          {eyebrow && <p className="text-sm font-medium text-muted-foreground">{eyebrow}</p>}
          <h2 id={headingId} className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {title}
          </h2>
          {subtitle && <p className="mt-4 max-w-lg text-base text-pretty text-muted-foreground">{subtitle}</p>}
          {cta && (
            <a
              href={cta.href}
              className="mt-7 inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {cta.label}
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
          )}
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[420px]" aria-hidden>
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,var(--color-muted)_0%,transparent_65%)]" />
          <div className="absolute inset-0 origin-center scale-[0.7] sm:scale-100">
            <Ring items={inner} radius={100} duration={36} reduce={reduce} />
            <Ring items={outer} radius={175} duration={52} reverse reduce={reduce} />
          </div>
          <div className="absolute top-1/2 left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-border bg-card text-card-foreground shadow-lg">
            {hub ?? (
              <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Workflow className="size-6" />
              </span>
            )}
          </div>
        </div>
      </div>

      <ul className="mx-auto mt-16 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {integrations.map((it, i) => (
          <motion.li
            key={it.name}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: reduce ? 0 : (i % 4) * 0.06 }}
          >
            <a
              href={it.href ?? "#"}
              className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <div className="flex items-start justify-between gap-3">
                <Logo integration={it} className="size-11" />
                <ArrowUpRight
                  className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                  aria-hidden
                />
              </div>
              <h3 className="mt-4 text-sm font-semibold">{it.name}</h3>
              {it.category && <p className="mt-0.5 text-xs text-muted-foreground">{it.category}</p>}
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{it.description}</p>
            </a>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
