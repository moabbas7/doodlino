"use client";

import { FileText, Languages, ListChecks, PenLine, Wand2 } from "lucide-react";
import GlassCommandChat from "@/components/ui/glass-command-chat";

const answers: Record<string, string> = {
  summarize: "Here is the short version: revenue is up 12%, support tickets are down, and two launches moved to next month.",
  translate: "Done. The text is now in Spanish and keeps your formatting.",
  todo: "1. Send the contract  2. Book the design review  3. Update the pricing page",
  rewrite: "Rewritten in a friendlier tone and cut to half the length.",
};

export default function Demo() {
  return (
    <GlassCommandChat
      className="w-full"
      commands={[
        { id: "summarize", label: "Summarize", description: "Shorten a long text", icon: FileText },
        { id: "translate", label: "Translate", description: "Into another language", icon: Languages },
        { id: "todo", label: "To-do list", description: "Turn notes into tasks", icon: ListChecks },
        { id: "rewrite", label: "Rewrite", description: "Change the tone", icon: PenLine },
        { id: "improve", label: "Improve", description: "Fix grammar and flow", icon: Wand2 },
      ]}
      onSend={(t) =>
        new Promise((done) => {
          const cmd = t.match(/^\/(\w+)/)?.[1] ?? "";
          setTimeout(() => done(answers[cmd] ?? "Sure. Tell me a little more and I will get started."), 900);
        })
      }
    />
  );
}
