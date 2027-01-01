"use client";

import FannedPhotoTestimonials from "@/components/ui/fanned-photo-testimonials";

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=700&q=80&auto=format&fit=crop`;

export default function Demo() {
  return (
    <FannedPhotoTestimonials
      testimonials={[
        {
          quote: "We moved our whole booking flow over in a weekend. Support tickets about double bookings simply stopped.",
          name: "Maya Thompson",
          role: "Operations lead, Harbor Clinics",
          avatar: img("1494790108377-be9c29b29330"),
          rating: 5,
        },
        {
          quote: "The reports finally match what our finance team sees. I stopped exporting spreadsheets every Friday.",
          name: "Daniel Okafor",
          role: "Head of finance, Northline",
          avatar: img("1507003211169-0a1dd7228f2d"),
          rating: 5,
        },
        {
          quote: "Onboarding a new store takes ten minutes now. Our managers set it up without calling anyone.",
          name: "Sofia Martins",
          role: "Retail director, Casa Verde",
          avatar: img("1438761681033-6461ffad8d80"),
          rating: 4,
        },
        {
          quote: "It is the first tool our drivers actually like opening. Fewer missed stops, fewer angry calls.",
          name: "Ethan Brooks",
          role: "Fleet manager, Quickroute",
          avatar: img("1500648767791-00dcc994a43e"),
          rating: 5,
        },
      ]}
    />
  );
}
