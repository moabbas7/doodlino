"use client";

import SplitContactPage from "@/components/ui/split-contact-page";

export default function Demo() {
  return (
    <div className="w-full">
      <SplitContactPage
        intro="Questions about plans, a project in mind, or just want to say hi? We read every message."
        details={{
          email: "hello@northwind.studio",
          phone: "+351 21 123 4567",
          office: "Rua das Flores 42, Lisbon",
          hours: "We reply Monday to Friday, 9:00–18:00 Lisbon time.",
          socials: [{ label: "LinkedIn", href: "#" }, { label: "Instagram", href: "#" }, { label: "Dribbble", href: "#" }],
        }}
        onSubmit={() => new Promise((r) => setTimeout(r, 1100))}
      />
    </div>
  );
}
