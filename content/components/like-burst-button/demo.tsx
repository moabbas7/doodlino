"use client";

import LikeBurstButton from "@/components/ui/like-burst-button";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 p-6">
      <LikeBurstButton count={128} />
      <LikeBurstButton count={2047} defaultLiked />
    </div>
  );
}
