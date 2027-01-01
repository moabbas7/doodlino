"use client";

import { useState } from "react";
import { CalendarDays, CreditCard, Mail, MapPinned, Printer } from "lucide-react";
import PatchBayIntegrations from "@/components/ui/patch-bay-integrations";

export default function Demo() {
  const [count, setCount] = useState(3);
  return (
    <div className="flex min-h-[620px] w-full flex-col items-center justify-center overflow-hidden px-4 py-12 sm:px-8">
      <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-5xl">Plug in what you already use</h2>
      <p className="mb-16 mt-4 text-center text-muted-foreground" role="status">
        {count === 0 ? "Nothing is connected yet." : `${count} of 5 connected. Pull a plug to stop it.`}
      </p>
      <PatchBayIntegrations
        panel="Front desk"
        onChange={(c) => setCount(c.length)}
        sockets={["mail", "cal", "print", "pay", "map"]}
        apps={[
          { id: "cal", name: "Calendar", icon: CalendarDays, color: "#3b6cf6", gives: "Bookings appear by themselves", on: true },
          { id: "pay", name: "Card reader", icon: CreditCard, color: "#e5532d", gives: "Paid means checked out", on: true },
          { id: "mail", name: "Mailbox", icon: Mail, color: "#e0a010", gives: "Questions become notes", on: true },
          { id: "map", name: "City map", icon: MapPinned, color: "#1f9d63", gives: "Walking routes for guests" },
          { id: "print", name: "Label printer", icon: Printer, color: "#9552d8", gives: "Luggage tags on arrival" },
        ]}
      />
    </div>
  );
}
