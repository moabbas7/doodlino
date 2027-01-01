"use client";

import SmoothAccordion from "@/components/ui/smooth-accordion";

export default function Demo() {
  return (
    <SmoothAccordion
      items={[
        { question: "Can I use these components commercially?", answer: "Yes. Copy them into any personal or client project; you own the code once it is in your repo." },
        { question: "Do they work with Tailwind v4?", answer: "Every component is written for Tailwind v4 and shadcn colour tokens, so they follow your theme." },
        { question: "What does Copy prompt do?", answer: "It copies one message with all the files, dependencies and steps, ready for Claude, Cursor or v0." },
        { question: "Is dark mode supported?", answer: "Components use theme tokens, so they switch with your light and dark themes automatically." },
      ]}
    />
  );
}
