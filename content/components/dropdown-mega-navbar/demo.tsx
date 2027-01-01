"use client";

import { BarChart3, BookOpen, Boxes, CreditCard, LifeBuoy, Newspaper, ShieldCheck, Zap } from "lucide-react";
import DropdownMegaNavbar from "@/components/ui/dropdown-mega-navbar";

const ic = (I: typeof Zap) => <I className="size-4" aria-hidden="true" />;

export default function Demo() {
  return (
    <div className="min-h-[140vh] w-full bg-background">
      <DropdownMegaNavbar
        logo={
          <span className="flex items-center gap-2 font-semibold">
            <span className="grid size-8 place-items-center rounded-lg bg-foreground text-background"><Boxes className="size-4" aria-hidden="true" /></span>
            Stackline
          </span>
        }
        items={[
          {
            label: "Product",
            children: [
              { label: "Analytics", href: "#", description: "Dashboards your whole team can read.", icon: ic(BarChart3) },
              { label: "Automations", href: "#", description: "Run jobs on a schedule or a trigger.", icon: ic(Zap) },
              { label: "Billing", href: "#", description: "Invoices, plans and usage in one place.", icon: ic(CreditCard) },
              { label: "Security", href: "#", description: "SSO, roles and an audit log.", icon: ic(ShieldCheck) },
            ],
          },
          {
            label: "Resources",
            children: [
              { label: "Docs", href: "#", description: "Guides and API reference.", icon: ic(BookOpen) },
              { label: "Blog", href: "#", description: "Product news and how-tos.", icon: ic(Newspaper) },
              { label: "Support", href: "#", description: "Talk to a person, any time.", icon: ic(LifeBuoy) },
            ],
          },
          { label: "Pricing", href: "#" },
          { label: "Customers", href: "#" },
        ]}
        secondary={{ label: "Sign in", href: "#" }}
        cta={{ label: "Start free", href: "#" }}
        defaultOpen="Product"
      />
      <main className="mx-auto grid max-w-3xl gap-4 px-6 py-24 text-center">
        <h1 className="font-display text-4xl font-bold tracking-tight">Your data, finally in one place</h1>
        <p className="text-muted-foreground">Hover or click Product and Resources. Scroll to see the bar blur. On a small screen, open the menu.</p>
      </main>
    </div>
  );
}
