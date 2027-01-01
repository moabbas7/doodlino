"use client";

import TearOffTicketCta from "@/components/ui/tear-off-ticket-cta";

export default function Demo() {
  return (
    <div className="flex min-h-[480px] w-full items-center justify-center overflow-hidden px-5 py-14 sm:px-10">
      <TearOffTicketCta
        title="One night of silent films with a loud piano"
        text="Three short films from the twenties, and Ida Brandt at the keys. The bar opens an hour before."
        facts={[
          { label: "When", value: "Fri 12 March, 20:00" },
          { label: "Where", value: "The Old Tram Depot" },
          { label: "Price", value: "Free" },
        ]}
        action="Tear off your seat"
        claimed={
          <div>
            <p className="text-4xl font-bold tabular-nums">Row F, 14</p>
            <p className="mt-2 text-sm text-muted-foreground">This seat is yours. Show it at the door.</p>
          </div>
        }
      />
    </div>
  );
}
