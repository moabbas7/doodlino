"use client";

import { useState } from "react";
import PillPagination from "@/components/ui/pill-pagination";

export default function Demo() {
  const [page, setPage] = useState(6);
  return (
    <div className="flex flex-col items-center gap-4">
      <PillPagination page={page} total={20} onPageChange={setPage} />
      <p className="text-sm text-muted-foreground">Showing page {page} of 20</p>
    </div>
  );
}
