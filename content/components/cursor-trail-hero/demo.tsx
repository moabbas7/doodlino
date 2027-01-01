"use client";

import CursorTrailHero from "@/components/ui/cursor-trail-hero";

const photo = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=480&h=600&q=70`;

export default function Demo() {
  return (
    <CursorTrailHero
      projects={[
        { title: "Rouge Atelier", year: "2026", image: photo("photo-1768696083080-15d4218ce844") },
        { title: "Haus Villas", year: "2026", image: photo("photo-1748063578185-3d68121b11ff") },
        { title: "Ember & Bun", year: "2025", image: photo("photo-1651993841930-946a700c1524") },
        { title: "Halden Motors", year: "2025", image: photo("photo-1580014317999-e9f1936787a5") },
        { title: "Galleria Nove", year: "2024", image: photo("photo-1565170556450-bdfc81864ca1") },
        { title: "Altitude Travel", year: "2024", image: photo("photo-1681167779860-ceb10418d405") },
        { title: "Noir Portraits", year: "2023", image: photo("photo-1610659128929-fa69328744e2") },
        { title: "Casa Brava", year: "2023", image: photo("photo-1544984243-ec57ea16fe25") },
      ]}
    />
  );
}
