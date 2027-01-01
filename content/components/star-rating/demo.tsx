"use client";

import { useState } from "react";
import StarRating from "@/components/ui/star-rating";

export default function Demo() {
  const [v, setV] = useState(4);
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <h2 className="text-lg font-semibold">How was your order?</h2>
        <p className="text-sm text-muted-foreground">Hover and click a star.</p>
      </div>
      <StarRating value={v} onChange={setV} />
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <StarRating value={3} readOnly size={16} /> Read-only, 3 of 5
      </div>
    </div>
  );
}
