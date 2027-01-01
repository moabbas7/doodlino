"use client";

import { useEffect, useRef, useState } from "react";
import { Archive, Reply, Send, Star } from "lucide-react";
import KeycapButton from "@/components/ui/keycap-button";

export default function Demo() {
  const [last, setLast] = useState("Press a key on your keyboard, or press one here.");
  const [sending, setSending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const send = () => {
    setSending(true);
    setLast("Sending the reply to Nadia.");
    timer.current = setTimeout(() => (setSending(false), setLast("Sent. Nadia has it.")), 1300);
  };
  return (
    <div className="flex min-h-[440px] w-full flex-col items-center justify-center gap-10 px-6 py-12">
      <p role="status" className="text-center text-lg text-muted-foreground">
        {last}
      </p>
      <div className="flex flex-wrap items-start justify-center gap-4">
        <KeycapButton shortcut="r" icon={<Reply className="size-[1.1em]" aria-hidden="true" />} onClick={() => setLast("Writing back to Nadia.")}>
          Reply
        </KeycapButton>
        <KeycapButton shortcut="s" icon={<Star className="size-[1.1em]" aria-hidden="true" />} onClick={() => setLast("Marked with a star.")}>
          Star
        </KeycapButton>
        <KeycapButton shortcut="e" tone="dark" icon={<Archive className="size-[1.1em]" aria-hidden="true" />} onClick={() => setLast("Put away. Press Z if that was too fast.")}>
          Archive
        </KeycapButton>
        <KeycapButton shortcut="Enter" tone="accent" loading={sending} icon={<Send className="size-[1.1em]" aria-hidden="true" />} onClick={send}>
          Send
        </KeycapButton>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <KeycapButton size="sm" shortcut="z" onClick={() => setLast("Undone.")}>
          Undo
        </KeycapButton>
        <KeycapButton size="lg" tone="accent" accent="#2f6fde" onClick={() => setLast("A new letter, still empty.")}>
          New letter
        </KeycapButton>
        <KeycapButton size="sm" disabled>
          Nothing to redo
        </KeycapButton>
      </div>
    </div>
  );
}
