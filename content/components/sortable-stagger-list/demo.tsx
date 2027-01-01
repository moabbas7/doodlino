"use client";

import SortableStaggerList from "@/components/ui/sortable-stagger-list";

export default function Demo() {
  return (
    <div className="w-full p-4 sm:p-8">
      <SortableStaggerList
        title="Q3 launch backlog"
        subtitle="Drag a handle to re-rank, or focus it and press Space, then the arrow keys."
        items={[
          { id: "pay", title: "Apple Pay at checkout", description: "Biggest drop-off is on the card form", meta: "5 pts", avatar: "https://i.pravatar.cc/80?img=12" },
          { id: "search", title: "Instant search with typo tolerance", description: "Index rebuild runs nightly at 02:00", meta: "8 pts", avatar: "https://i.pravatar.cc/80?img=32" },
          { id: "invoices", title: "PDF invoices in 14 languages", description: "Finance needs this before the EU launch", meta: "3 pts", avatar: "https://i.pravatar.cc/80?img=5" },
          { id: "mobile", title: "Offline mode for the field app", description: "Sync queue and conflict banner", meta: "13 pts", avatar: "https://i.pravatar.cc/80?img=47" },
          { id: "a11y", title: "WCAG 2.2 audit fixes", description: "17 issues left, 4 of them blocking", meta: "5 pts", avatar: "https://i.pravatar.cc/80?img=15" },
        ]}
      />
    </div>
  );
}
