"use client";

import { CalendarDays, Mail, MapPin, Mic, ShoppingBag } from "lucide-react";
import LinkInBioPage from "@/components/ui/link-in-bio-page";

const img = (id: string, w = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export default function Demo() {
  return (
    <div className="flex w-full justify-center p-4 sm:p-8">
      <LinkInBioPage
        name="Inés Calvo"
        bio="Potter in Valencia. I throw cups that fit two hands and teach on Thursdays."
        avatar="https://i.pravatar.cc/200?img=48"
        cover={{ src: img("1565193566173-7a0ee3dbe261", 900), alt: "Three grey bottle vases with dried flowers" }}
        contacts={[
          { label: "Email", href: "#mail", icon: <Mail /> },
          { label: "Studio on the map", href: "#map", icon: <MapPin /> },
          { label: "Course dates", href: "#dates", icon: <CalendarDays /> },
        ]}
        links={[
          { title: "Winter kiln, 24 new pieces", note: "Online on Friday at 10:00", href: "#shop", image: img("1493106641515-6b5631de4bb9") },
          { title: "Shop the studio", note: "Cups, bowls, seconds", href: "#studio", icon: <ShoppingBag /> },
          { title: "Learn to throw", note: "Six evenings, all levels", href: "#course", image: img("1490312278390-ab64016e0aa9", 200) },
          { title: "Talking clay", note: "My podcast with other makers", href: "#podcast", icon: <Mic /> },
        ]}
      />
    </div>
  );
}
