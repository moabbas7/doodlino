"use client";

import AiChatPanel from "@/components/ui/ai-chat-panel";

const REPLIES: Record<string, string> = {
  hero: "Try a big, short headline, one line of supporting text, and a single primary button. Keep the background quiet so the words do the work.",
  color: "Pick one neutral for surfaces, one for text and one accent for actions. Use the accent sparingly so buttons stand out.",
};

export default function Demo() {
  return (
    <div className="w-full px-4">
      <AiChatPanel
        className="mx-auto"
        title="Design helper"
        suggestions={["How do I write a good hero?", "Pick colours for my app", "Explain border radius"]}
        respond={async (history) => {
          await new Promise((r) => setTimeout(r, 900));
          const q = history[history.length - 1].content.toLowerCase();
          if (q.includes("hero")) return REPLIES.hero;
          if (q.includes("colour") || q.includes("color")) return REPLIES.color;
          return "Good question! In a real app, connect `respond` to your AI API and return its answer here. This demo replies with canned text.";
        }}
      />
    </div>
  );
}
