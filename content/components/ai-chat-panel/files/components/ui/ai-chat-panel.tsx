"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, Copy, RotateCcw, Square } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

/**
 * A chat panel. `respond` gets the history and returns the reply text;
 * the reply is revealed word by word so it feels streamed.
 */
export function AiChatPanel({
  title = "Assistant",
  suggestions = [],
  respond,
  initialMessages = [],
  className,
}: {
  title?: string;
  suggestions?: string[];
  respond: (history: ChatMessage[]) => Promise<string>;
  initialMessages?: ChatMessage[];
  className?: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const stop = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);
  const seq = useRef(0);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const history: ChatMessage[] = [...messages, { id: `u${seq.current++}`, role: "user", content }];
    setMessages(history);
    setDraft("");
    setBusy(true);
    stop.current = false;
    try {
      const reply = await respond(history);
      const id = `a${seq.current++}`;
      const words = reply.split(/(\s+)/);
      setMessages((m) => [...m, { id, role: "assistant", content: "" }]);
      for (let i = 0; i < words.length && !stop.current; i++) {
        await new Promise((r) => setTimeout(r, 28));
        const shown = words.slice(0, i + 1).join("");
        setMessages((m) => m.map((x) => (x.id === id ? { ...x, content: shown } : x)));
      }
    } catch {
      setMessages((m) => [...m, { id: `e${seq.current++}`, role: "assistant", content: "Something went wrong. Try again." }]);
    } finally {
      setBusy(false);
    }
  }

  const last = messages[messages.length - 1];
  const thinking = busy && last?.role === "user";

  return (
    <div className={cn("flex h-[560px] w-full max-w-lg flex-col overflow-hidden rounded-3xl border bg-card shadow-xl", className)}>
      <header className="flex items-center gap-3 border-b px-5 py-3.5">
        <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-background">
          <Bot className="size-4" />
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-xs text-muted-foreground">{busy ? "Typing…" : "Online"}</p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => setMessages([])}
            aria-label="New chat"
            className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-4" />
          </button>
        )}
      </header>

      <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <p className="text-sm text-muted-foreground">Ask anything to get started.</p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => send(s)} className="rounded-full border px-3 py-1.5 text-sm hover:bg-muted">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={cn("group flex animate-in fade-in slide-in-from-bottom-1 duration-300", m.role === "user" && "justify-end")}>
            <div
              className={cn(
                "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                m.role === "user" ? "rounded-br-md bg-foreground text-background" : "rounded-bl-md bg-muted",
              )}
            >
              {m.content}
              {m.role === "assistant" && m.content && !busy && (
                <button
                  type="button"
                  onClick={() => navigator.clipboard?.writeText(m.content)}
                  aria-label="Copy reply"
                  className="ml-2 inline-flex translate-y-0.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100"
                >
                  <Copy className="size-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
        {thinking && (
          <div className="flex gap-1 rounded-2xl rounded-bl-md bg-muted px-4 py-3.5" style={{ width: "fit-content" }} aria-label="Assistant is thinking">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 120}ms` }} />
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
        className="border-t p-3"
      >
        <div className="flex items-end gap-2 rounded-2xl border bg-background p-1.5 pl-3.5 focus-within:ring-4 focus-within:ring-ring/15">
          <label htmlFor="ai-chat-input" className="sr-only">
            Message
          </label>
          <textarea
            id="ai-chat-input"
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(draft);
              }
            }}
            placeholder="Message…"
            className="max-h-32 flex-1 resize-none bg-transparent py-1.5 text-sm outline-none [field-sizing:content] placeholder:text-muted-foreground"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => (stop.current = true)}
              aria-label="Stop"
              className="inline-flex size-8 items-center justify-center rounded-xl bg-foreground text-background"
            >
              <Square className="size-3 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Send"
              className="inline-flex size-8 items-center justify-center rounded-xl bg-foreground text-background transition-opacity disabled:opacity-30"
            >
              <ArrowUp className="size-4" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default AiChatPanel;
