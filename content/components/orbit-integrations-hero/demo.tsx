"use client";

import { Calendar, Cloud, CreditCard, Database, FileText, Mail, MessageSquare, ShieldCheck, Sparkles, Webhook } from "lucide-react";
import OrbitIntegrationsHero from "@/components/ui/orbit-integrations-hero";

const I = (Icon: typeof Mail, cls: string) => <Icon className={`size-6 ${cls}`} aria-hidden="true" />;

export default function Demo() {
  return (
    <div className="w-full">
      <OrbitIntegrationsHero
        title="Plays well with the tools you already use"
        subtitle="Connect your inbox, calendar, payments and data in a few clicks. No code, no glue scripts."
        center={<Sparkles className="size-8" aria-label="Your product" />}
        cta={{ label: "Browse integrations", href: "#integrations" }}
        integrations={[
          { name: "Mail", description: "Turn emails into tasks automatically.", logo: I(Mail, "text-sky-500") },
          { name: "Calendar", description: "Sync deadlines both ways.", logo: I(Calendar, "text-rose-500") },
          { name: "Chat", description: "Get updates in your team channels.", logo: I(MessageSquare, "text-violet-500") },
          { name: "Payments", description: "Send invoices and track payouts.", logo: I(CreditCard, "text-emerald-500") },
          { name: "Docs", description: "Link specs to every project.", logo: I(FileText, "text-amber-500") },
          { name: "Storage", description: "Attach files from any cloud drive.", logo: I(Cloud, "text-cyan-500") },
          { name: "Database", description: "Query your own tables in reports.", logo: I(Database, "text-orange-500") },
          { name: "Webhooks", description: "Trigger anything when work changes.", logo: I(Webhook, "text-fuchsia-500") },
          { name: "SSO", description: "Sign in with your company identity.", logo: I(ShieldCheck, "text-lime-600") },
        ]}
      />
    </div>
  );
}
