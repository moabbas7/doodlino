"use client";

import { BellRing, CreditCard, Database, FileSpreadsheet, MailOpen, MessageSquareText, Star, Workflow } from "lucide-react";
import SignalPathDiagram from "@/components/ui/signal-path-diagram";

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-4xl p-4 sm:p-8">
      <SignalPathDiagram
        hub={{ label: "Your rules", icon: <Workflow /> }}
        sources={[
          { id: "pay", label: "Payment", icon: <CreditCard />, color: "#6a5cf0" },
          { id: "chat", label: "Message", icon: <MessageSquareText />, color: "#1f86e0" },
          { id: "review", label: "Review", icon: <Star />, color: "#e2a01b" },
        ]}
        outputs={[
          { id: "sheet", label: "Ledger", icon: <FileSpreadsheet />, color: "#6a5cf0" },
          { id: "ping", label: "Team alert", icon: <BellRing />, color: "#e2553f" },
          { id: "mail", label: "Thank-you note", icon: <MailOpen />, color: "#1f86e0" },
          { id: "crm", label: "Customer file", icon: <Database />, color: "#6b7280" },
        ]}
        routes={{ pay: ["sheet", "mail", "crm"], chat: ["ping", "crm"], review: ["ping", "mail"] }}
      />
      <p className="mt-6 text-center text-sm text-muted-foreground">Press a payment, a message or a review to send it through.</p>
    </div>
  );
}
