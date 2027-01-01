"use client";

import { useEffect, useRef, useState } from "react";
import AutoGrowPromptBox, { type PromptPayload } from "@/components/ui/auto-grow-prompt-box";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
}

const REPLY =
  "Here is a quick plan for the Lisbon offsite: fly in Thursday, keep Friday for two strategy blocks at the Alfama venue, and leave Saturday free. With 14 people, budget roughly 9,800 EUR including hotel, venue and two group dinners.";

export default function Demo() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: "user", text: "We have 14 people and three days in Lisbon in May. Can you sketch an offsite plan?" },
    { id: 2, role: "assistant", text: "Happy to. Do you want mostly work sessions, or a mix with team activities?" },
  ]);
  const [streaming, setStreaming] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const nextId = useRef(3);

  useEffect(() => () => clearInterval(timer.current), []);

  const stop = () => {
    clearInterval(timer.current);
    setStreaming(false);
  };

  const onSend = ({ text, files }: PromptPayload) => {
    const userText = text || `Sent ${files.length} file${files.length === 1 ? "" : "s"}`;
    const replyId = nextId.current + 1;
    nextId.current += 2;
    setMessages((m) => [...m, { id: replyId - 1, role: "user", text: userText }, { id: replyId, role: "assistant", text: "" }]);
    setStreaming(true);
    const words = REPLY.split(" ");
    let i = 0;
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      i += 1;
      setMessages((m) => m.map((msg) => (msg.id === replyId ? { ...msg, text: words.slice(0, i).join(" ") } : msg)));
      if (i >= words.length) stop();
    }, 60);
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10 sm:px-6">
      <ol className="flex flex-col gap-4" aria-live="polite">
        {messages.map((m) => (
          <li key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <p
              className={
                m.role === "user"
                  ? "max-w-[85%] rounded-3xl bg-muted px-4 py-2.5 text-sm leading-6"
                  : "max-w-[90%] text-sm leading-6 text-foreground"
              }
            >
              {m.text || <span className="inline-block size-2.5 animate-pulse rounded-full bg-foreground" aria-label="Thinking" />}
            </p>
          </li>
        ))}
      </ol>
      <AutoGrowPromptBox placeholder="Ask about flights, venues or budgets" onSend={onSend} streaming={streaming} onStop={stop} />
    </div>
  );
}
