"use client";

import { useEffect, useState } from "react";
import { Check, ListTodo, NotebookPen, Timer } from "lucide-react";
import UnfoldingDock from "@/components/ui/unfolding-dock";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function Demo() {
  const [left, setLeft] = useState(1500);
  const [run, setRun] = useState(false);
  const [note, setNote] = useState("Ask Mira about the blue tiles.");
  const [todo, setTodo] = useState([
    { text: "Measure the hallway", done: true },
    { text: "Call the electrician", done: false },
    { text: "Order two door handles", done: false },
  ]);
  useEffect(() => {
    if (!run) return;
    const t = window.setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearInterval(t);
  }, [run]);

  const button = "h-11 rounded-full px-6 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
  return (
    <div className="flex h-[560px] w-full flex-col items-center justify-end p-8">
      <UnfoldingDock
        label="Tools"
        defaultOpen="todo"
        tools={[
          {
            id: "todo",
            label: "To do",
            icon: ListTodo,
            width: 340,
            height: 208,
            panel: (
              <ul className="space-y-1 p-3">
                {todo.map((t, i) => (
                  <li key={t.text}>
                    <button type="button" role="checkbox" aria-checked={t.done} onClick={() => setTodo(todo.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))} className="flex h-14 w-full items-center gap-3 rounded-2xl px-3 text-left hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <span className={`grid size-6 place-items-center rounded-full border-2 ${t.done ? "border-[#ff5a3c] bg-[#ff5a3c] text-white" : "border-foreground/25"}`}>{t.done && <Check className="size-3.5" strokeWidth={3.5} />}</span>
                      <span className={t.done ? "text-muted-foreground line-through" : ""}>{t.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ),
          },
          {
            id: "timer",
            label: "Timer",
            icon: Timer,
            width: 300,
            height: 230,
            live: run,
            panel: (
              <div className="flex h-full flex-col items-center justify-center gap-5">
                <p className="text-7xl font-semibold tracking-tight tabular-nums">{clock(left)}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setRun(!run)} className={`${button} bg-[#ff5a3c] text-black`}>
                    {run ? "Pause" : "Start"}
                  </button>
                  <button type="button" onClick={() => setLeft(1500)} className={`${button} bg-muted`}>
                    Reset
                  </button>
                </div>
              </div>
            ),
          },
          {
            id: "note",
            label: "Note",
            icon: NotebookPen,
            width: 420,
            height: 260,
            panel: <textarea aria-label="Note" value={note} onChange={(e) => setNote(e.target.value)} className="size-full resize-none bg-transparent p-6 text-lg leading-relaxed outline-none" />,
          },
        ]}
      />
    </div>
  );
}
