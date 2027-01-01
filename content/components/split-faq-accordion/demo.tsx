"use client";

import SplitFaqAccordion from "@/components/ui/split-faq-accordion";

const ITEMS = [
  { question: "Can I try it before paying?", answer: "Yes. Every plan starts with a 14-day trial with all features on, and you don't need a card to start." },
  { question: "How does billing work for teams?", answer: "You pay per active seat each month. Add or remove people any time and we prorate the difference on your next invoice." },
  { question: "Can I import my existing projects?", answer: "Bring projects in from Trello, Asana, Jira or a CSV file. Comments, attachments and due dates come along." },
  { question: "Where is my data stored?", answer: "In the region you pick when you create the workspace: the US, the EU or Australia. You can move it later without downtime." },
  { question: "What happens if I cancel?", answer: "Your workspace stays readable for 30 days so you can export everything. After that it is deleted for good." },
];

export default function Demo() {
  return (
    <div className="w-full">
      <SplitFaqAccordion
        items={ITEMS}
        intro={<>Can&apos;t find what you need? <a href="#contact" className="font-medium text-foreground underline underline-offset-4">Talk to our team</a>, we usually answer within an hour.</>}
      />
    </div>
  );
}
