"use client";

import HighlightSearchFaq from "@/components/ui/highlight-search-faq";

const items = [
  { topic: "Bikes", question: "Which bike fits a child of eight?", answer: "Most eight-year-olds ride our 24 inch bike. Tell us the height when you book and we set the saddle before you arrive." },
  { topic: "Bikes", question: "Can I bring my dog?", answer: "Yes. A trailer for dogs up to 35 kilos costs 9 euros a day. Two cargo bikes have a box with a ramp." },
  { topic: "Booking", question: "What happens if it rains?", answer: "Move your booking to another day for free until eight in the morning. Rain capes are in every pannier." },
  { topic: "Booking", question: "Do I pay a deposit?", answer: "We hold 50 euros on your card and release it when the bike is back. Nothing is taken unless something is broken." },
  { topic: "On the way", question: "I have a flat tyre. Now what?", answer: "Call the number on the frame. We come to you inside the ring road, usually within the hour, and swap the bike." },
  { topic: "On the way", question: "Where can I leave the bike in the evening?", answer: "At any of our four stands until midnight. Lock it, take a photo in the app and the rental ends." },
];

export default function Demo() {
  return (
    <div className="min-h-[640px] w-full p-5 sm:p-10">
      <HighlightSearchFaq title="Before you ride" items={items} contact={{ label: "Ask us instead", href: "#stage" }} />
    </div>
  );
}
