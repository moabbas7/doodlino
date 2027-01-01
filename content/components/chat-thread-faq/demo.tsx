"use client";

import ChatThreadFaq from "@/components/ui/chat-thread-faq";

const entries = [
  { question: "Can I change my delivery day?", answer: "Yes, until 8 pm the evening before. Open the order, press the date and pick another one. It costs nothing." },
  { question: "What if nobody is home?", answer: "The courier leaves the box in the spot you named, takes a photo and sends it to you. Cold packs keep it fresh for ten hours." },
  { question: "Do you take the boxes back?", answer: "We do. Put the last one outside on your next delivery day and it goes back on the van." },
  { question: "How do I skip a week?", answer: "Press “Skip” on any week in your calendar. You only pay for weeks that arrive." },
];

export default function Demo() {
  return (
    <div className="w-full p-4 sm:p-8">
      <ChatThreadFaq agent={{ name: "Marta from Greenbox", role: "Usually answers in a minute", avatar: "https://i.pravatar.cc/120?img=45" }} entries={entries} />
    </div>
  );
}
