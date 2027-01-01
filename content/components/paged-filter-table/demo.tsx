"use client";

import PagedFilterTable from "@/components/ui/paged-filter-table";

export default function Demo() {
  return (
    <div className="w-full max-w-4xl p-4 sm:p-6">
      <PagedFilterTable caption="Recent invoices" pageSize={5} />
    </div>
  );
}
