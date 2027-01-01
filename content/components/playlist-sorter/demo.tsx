"use client";

import PlaylistSorter from "@/components/ui/playlist-sorter";

const tracks = [
  { id: "t1", title: "Low Tide", artist: "Harbour Lights", length: 214, cover: ["#1f3b57", "#f2b84b"] as [string, string] },
  { id: "t2", title: "Paper Lanterns", artist: "Mika Oduya", length: 187, cover: ["#e4572e", "#ffe3d3"] as [string, string] },
  { id: "t3", title: "Second Breakfast", artist: "The Slow Trains", length: 241, cover: ["#f3dfc1", "#7a3b69"] as [string, string] },
  { id: "t4", title: "Night Bus Home", artist: "Lena Falk", length: 263, cover: ["#28234f", "#8fa6ff"] as [string, string] },
  { id: "t5", title: "Window Seat", artist: "Cassia", length: 198, cover: ["#b9d6e8", "#24435c"] as [string, string] },
];

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-4 sm:p-8">
      <PlaylistSorter title="Sunday, windows open" tracks={tracks} defaultPlaying="t2" />
    </div>
  );
}
