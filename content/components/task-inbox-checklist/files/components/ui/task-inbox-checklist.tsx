"use client";

import { useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, CalendarDays, Check, Flag, ListTodo, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export type TaskPriority = "high" | "medium" | "low";

export interface ChecklistTask {
  id: string;
  title: string;
  due: string;
  priority: TaskPriority;
  project: string;
  notes: string;
  subtasks: { id: string; label: string; done: boolean }[];
  done: boolean;
}

export interface TaskInboxChecklistProps {
  tasks?: ChecklistTask[];
  title?: string;
  onToggleTask?: (id: string, done: boolean) => void;
  onToggleSubtask?: (taskId: string, subtaskId: string, done: boolean) => void;
  className?: string;
}

const DEFAULT_TASKS: ChecklistTask[] = [
  {
    id: "t1",
    title: "Ship the onboarding checklist",
    due: "Today",
    priority: "high",
    project: "Growth",
    notes: "The new flow goes to 10% of sign-ups first. Watch the activation chart for a day before widening it.",
    done: false,
    subtasks: [
      { id: "s1", label: "Final copy review with Priya", done: true },
      { id: "s2", label: "Turn on the 10% flag", done: false },
      { id: "s3", label: "Post the rollout note in #launches", done: false },
    ],
  },
  {
    id: "t2",
    title: "Reply to the Lisbon venue",
    due: "Tomorrow",
    priority: "medium",
    project: "Team offsite",
    notes: "They can hold the rooftop for 14 people on 12 to 14 May. Deposit is due Friday.",
    done: false,
    subtasks: [
      { id: "s1", label: "Confirm head count", done: true },
      { id: "s2", label: "Ask about dietary options", done: true },
    ],
  },
  {
    id: "t3",
    title: "Renew the design tool licences",
    due: "Fri",
    priority: "low",
    project: "Operations",
    notes: "Six seats. Drop the two unused ones before renewing.",
    done: true,
    subtasks: [{ id: "s1", label: "Export the seat list", done: true }],
  },
  {
    id: "t4",
    title: "Write the Q3 roadmap summary",
    due: "Mon",
    priority: "medium",
    project: "Product",
    notes: "One page: three bets, what we stop doing, and the metric each bet moves.",
    done: false,
    subtasks: [
      { id: "s1", label: "Collect notes from leads", done: false },
      { id: "s2", label: "Draft the three bets", done: false },
    ],
  },
];

const PRIORITY: Record<TaskPriority, { label: string; className: string }> = {
  high: { label: "High", className: "text-destructive" },
  medium: { label: "Medium", className: "text-foreground" },
  low: { label: "Low", className: "text-muted-foreground" },
};

function Box({ checked, mixed, onChange, label, size = "md" }: { checked: boolean; mixed?: boolean; onChange: () => void; label: string; size?: "sm" | "md" }) {
  const reduce = useReducedMotion();
  const on = checked || mixed;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={mixed ? "mixed" : checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={cn(
        "grid flex-none place-items-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        size === "sm" ? "size-4" : "size-5",
        on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:border-foreground/40",
      )}
    >
      <AnimatePresence initial={false}>
        {on && (
          <motion.span
            key={mixed ? "mixed" : "check"}
            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={reduce ? undefined : { scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 28 }}
          >
            {mixed ? <Minus className={size === "sm" ? "size-3" : "size-3.5"} strokeWidth={3} /> : <Check className={size === "sm" ? "size-3" : "size-3.5"} strokeWidth={3} />}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/** A task app screen: a checklist on the left, the selected task's detail and subtasks on the right; stacks on mobile. */
export default function TaskInboxChecklist({ tasks: initial = DEFAULT_TASKS, title = "My tasks", onToggleTask, onToggleSubtask, className }: TaskInboxChecklistProps) {
  const [tasks, setTasks] = useState(initial);
  const [selected, setSelected] = useState<string | null>(initial[0]?.id ?? null);
  const [mobileDetail, setMobileDetail] = useState(false);
  const [filter, setFilter] = useState<"open" | "all">("all");
  const listId = useId();

  const visible = useMemo(() => tasks.filter((t) => filter === "all" || !t.done), [tasks, filter]);
  const current = tasks.find((t) => t.id === selected) ?? null;
  const doneCount = tasks.filter((t) => t.done).length;

  const toggleTask = (id: string) =>
    setTasks((all) =>
      all.map((t) => {
        if (t.id !== id) return t;
        const done = !t.done;
        onToggleTask?.(id, done);
        return { ...t, done, subtasks: done ? t.subtasks.map((s) => ({ ...s, done: true })) : t.subtasks };
      }),
    );

  const toggleSub = (taskId: string, subId: string) =>
    setTasks((all) =>
      all.map((t) => {
        if (t.id !== taskId) return t;
        const subtasks = t.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s));
        const changed = subtasks.find((s) => s.id === subId);
        if (changed) onToggleSubtask?.(taskId, subId, changed.done);
        return { ...t, subtasks, done: subtasks.every((s) => s.done) };
      }),
    );

  return (
    <section aria-label={title} className={cn("w-full overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm", className)}>
      <div className="grid md:min-h-[440px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className={cn("flex min-w-0 flex-col border-border md:border-r", mobileDetail && "max-md:hidden")}>
          <header className="flex items-center gap-3 border-b border-border px-4 py-3.5">
            <span className="grid size-8 place-items-center rounded-lg bg-muted"><ListTodo className="size-4" aria-hidden="true" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold">{title}</h2>
              <p className="text-xs text-muted-foreground tabular-nums">{doneCount} of {tasks.length} done</p>
            </div>
            <div role="group" aria-label="Filter tasks" className="flex rounded-lg bg-muted p-0.5 text-xs font-medium">
              {(["all", "open"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={cn("rounded-md px-2.5 py-1 capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", filter === f ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground")}
                >
                  {f}
                </button>
              ))}
            </div>
          </header>
          <ul id={listId} aria-label="Tasks" className="flex-1 divide-y divide-border">
            <AnimatePresence initial={false}>
              {visible.map((t) => {
                const subsDone = t.subtasks.filter((s) => s.done).length;
                const mixed = !t.done && subsDone > 0;
                return (
                  <motion.li key={t.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}>
                    <div
                      className={cn("flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50", selected === t.id && "bg-muted/70")}
                    >
                      <span className="pt-0.5"><Box checked={t.done} mixed={mixed} onChange={() => toggleTask(t.id)} label={`Mark "${t.title}" as ${t.done ? "not done" : "done"}`} /></span>
                      <button
                        type="button"
                        aria-current={selected === t.id ? "true" : undefined}
                        onClick={() => {
                          setSelected(t.id);
                          setMobileDetail(true);
                        }}
                        className="grid min-w-0 flex-1 gap-1 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className={cn("truncate text-sm font-medium transition-colors", t.done && "text-muted-foreground line-through")}>{t.title}</span>
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1"><CalendarDays className="size-3" aria-hidden="true" />{t.due}</span>
                          <span>{t.project}</span>
                          {t.subtasks.length > 0 && <span className="tabular-nums">{subsDone}/{t.subtasks.length}</span>}
                        </span>
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {visible.length === 0 && <li className="px-4 py-10 text-center text-sm text-muted-foreground">Everything is done. Nice work.</li>}
          </ul>
        </div>

        <div className={cn("min-w-0", !mobileDetail && "max-md:hidden")}>
          {current ? (
            <article aria-label={current.title} className="grid gap-5 p-5">
              <button type="button" onClick={() => setMobileDetail(false)} className="inline-flex w-fit items-center gap-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden">
                <ArrowLeft className="size-4" aria-hidden="true" /> All tasks
              </button>
              <div className="flex items-start gap-3">
                <span className="pt-1"><Box checked={current.done} onChange={() => toggleTask(current.id)} label={`Mark "${current.title}" as ${current.done ? "not done" : "done"}`} /></span>
                <div className="grid min-w-0 gap-1">
                  <h3 className={cn("text-lg font-semibold tracking-tight", current.done && "text-muted-foreground line-through")}>{current.title}</h3>
                  <p className="text-sm text-muted-foreground">{current.project}</p>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-muted/60 p-3">
                  <dt className="text-xs text-muted-foreground">Due</dt>
                  <dd className="mt-1 inline-flex items-center gap-1.5 font-medium"><CalendarDays className="size-3.5" aria-hidden="true" />{current.due}</dd>
                </div>
                <div className="rounded-xl bg-muted/60 p-3">
                  <dt className="text-xs text-muted-foreground">Priority</dt>
                  <dd className={cn("mt-1 inline-flex items-center gap-1.5 font-medium", PRIORITY[current.priority].className)}><Flag className="size-3.5" aria-hidden="true" />{PRIORITY[current.priority].label}</dd>
                </div>
              </dl>
              <p className="text-sm leading-relaxed text-muted-foreground">{current.notes}</p>
              {current.subtasks.length > 0 && (
                <div className="grid gap-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Subtasks</h4>
                  <ul className="grid gap-1">
                    {current.subtasks.map((s) => (
                      <li key={s.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/50">
                        <Box size="sm" checked={s.done} onChange={() => toggleSub(current.id, s.id)} label={`${s.label}: mark as ${s.done ? "not done" : "done"}`} />
                        <span className={cn("text-sm", s.done && "text-muted-foreground line-through")}>{s.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ) : (
            <p className="p-10 text-center text-sm text-muted-foreground">Pick a task to see its details.</p>
          )}
        </div>
      </div>
    </section>
  );
}
