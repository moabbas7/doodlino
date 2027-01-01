"use client";

import CookieChipConsent from "@/components/ui/cookie-chip-consent";

export default function Demo() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden px-6 py-10 sm:px-12">
      <div className="ml-auto max-w-md">
        <h1 className="text-4xl font-semibold tracking-tight">Rye with walnuts</h1>
        <p className="mt-4 text-lg text-muted-foreground">Start the evening before. The dough does most of the work while you are asleep, and it does not mind if you are late.</p>
        <ul className="mt-8 divide-y border-y">
          {["400 g rye flour", "100 g spelt flour", "380 g water, cool", "10 g salt", "Two hands of walnuts"].map((l) => (
            <li key={l} className="py-3">
              {l}
            </li>
          ))}
        </ul>
      </div>
      <CookieChipConsent
        storageKey="demo-cookie-chips"
        text="Each colour is something this site would like to remember. Take out what you do not want."
        reopen="Change my cookie"
        kinds={[
          { id: "base", name: "The dough", text: "Keeps your basket and your sign-in", color: "#5b3a1e", needed: true },
          { id: "count", name: "Counting", text: "How many people read a recipe", color: "#2f6fde" },
          { id: "taste", name: "Your taste", text: "Recipes like the ones you cooked", color: "#d8433b" },
        ]}
      />
    </div>
  );
}
