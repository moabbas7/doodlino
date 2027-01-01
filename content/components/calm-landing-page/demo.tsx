"use client";

import CalmLandingPage from "@/components/ui/calm-landing-page";

export default function Demo() {
  return (
    <CalmLandingPage
      config={{
        brand: "Stillwater",
        nav: [{ label: "Practices", href: "#practices" }, { label: "Retreats", href: "#retreats" }, { label: "Journal", href: "#journal" }],
        hero: {
          eyebrow: "Ten minutes a day",
          title: "Slow down. Breathe. Begin again.",
          subtitle: "Guided sessions for busy minds, recorded in quiet places around the world.",
          image: "https://picsum.photos/seed/dd-calm-lake/900/1100",
          imageAlt: "A still lake at dawn",
          cta: { label: "Start your first session", href: "#start" },
        },
        practices: [
          { title: "Morning stillness", text: "Five quiet minutes before the day asks anything of you." },
          { title: "Walking focus", text: "Turn the walk to work into practice, one step at a time." },
          { title: "Evening release", text: "Let the day settle so sleep comes easily." },
        ],
        quote: { text: "I started for the sleep. I stayed for the quiet ten minutes that are only mine.", by: "Amara, member since 2024" },
        footer: { note: "© 2026 Stillwater", links: [{ label: "Privacy", href: "#privacy" }, { label: "Contact", href: "#contact" }] },
      }}
    />
  );
}
