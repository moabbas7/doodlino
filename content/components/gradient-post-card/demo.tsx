"use client";

import GradientPostCard from "@/components/ui/gradient-post-card";

export default function Demo() {
  return (
    <div className="flex w-full justify-center px-4 py-10">
      <GradientPostCard
        defaultLiked
        post={{
          author: "Jonah Reyes",
          handle: "jonahships",
          avatar: "https://i.pravatar.cc/96?img=12",
          verified: true,
          content:
            "We cut our cold start from 1.8s to 240ms by moving auth checks to the edge and lazy-loading the editor. Full write-up drops Thursday. #webperf @northwind_dev",
          image: { src: "https://picsum.photos/seed/latencychart/800/450", alt: "Chart showing load time dropping over six weeks" },
          timestamp: "4:18 PM · Nov 6, 2026",
          views: 126400,
          replies: 142,
          reposts: 918,
          likes: 6203,
        }}
      />
    </div>
  );
}
