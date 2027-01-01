"use client";

import SentenceBuilderForm from "@/components/ui/sentence-builder-form";

export default function Demo() {
  return (
    <div className="flex min-h-[520px] w-full items-center justify-center p-6 sm:p-10">
      <SentenceBuilderForm
        sentence={[
          "Hello, my name is",
          { name: "name", label: "Your name", hint: "your name" },
          "and I am planning a",
          { name: "event", label: "The occasion", type: "select", hint: "occasion", options: ["birthday", "wedding", "team lunch", "quiet dinner"], value: "team lunch" },
          "for",
          { name: "guests", label: "The number of guests", type: "number", hint: "how many", value: "24" },
          "people on",
          { name: "date", label: "The date", type: "date", hint: "pick a day" },
          ". Please write to me at",
          { name: "email", label: "Your email", type: "email", hint: "name@email.com" },
          ".",
        ]}
        action="Ask for a menu"
        onSubmit={() => new Promise((r) => setTimeout(r, 1100))}
        done={(v) => (
          <p className="text-3xl font-medium leading-snug tracking-tight sm:text-4xl">
            Thank you, {v.name}. A menu for {v.guests} is on its way to {v.email}.
          </p>
        )}
      />
    </div>
  );
}
