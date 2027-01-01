"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Kind = "success" | "error" | "info";

interface Toast {
  id: number;
  kind: Kind;
  title: string;
  description?: string;
  leaving?: boolean;
}

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info };
const TINT = { success: "text-emerald-500", error: "text-red-500", info: "text-sky-500" };

const ToastContext = createContext<((t: Omit<Toast, "id">) => void) | null>(null);

/** Call inside <ToastProvider>: const toast = useToast(); toast({ kind: "success", title: "Saved" }) */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

export function ToastProvider({ children, duration = 4000, max = 4 }: { children: React.ReactNode; duration?: number; max?: number }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hover, setHover] = useState(false);
  const seq = useRef(0);
  const timers = useRef(new Map<number, number>());

  const remove = useCallback((id: number) => {
    setToasts((l) => l.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    window.setTimeout(() => setToasts((l) => l.filter((t) => t.id !== id)), 220);
  }, []);

  const push = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = seq.current++;
      setToasts((l) => [...l, { ...t, id }].slice(-max));
      timers.current.set(id, window.setTimeout(() => remove(id), duration));
    },
    [duration, max, remove],
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((t) => window.clearTimeout(t));
  }, []);

  const visible = [...toasts].reverse();

  return (
    <ToastContext.Provider value={push}>
      {children}
      <ol
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col items-end"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        {visible.map((t, i) => {
          const Icon = ICONS[t.kind];
          const stacked = !hover && i > 0;
          return (
            <li
              key={t.id}
              className={cn(
                "pointer-events-auto absolute right-0 bottom-0 flex w-full items-start gap-3 rounded-2xl border bg-popover p-4 text-popover-foreground shadow-xl transition-all duration-300 ease-[cubic-bezier(.3,.9,.3,1)]",
                t.leaving ? "translate-x-[110%] opacity-0" : "animate-in fade-in slide-in-from-bottom-4",
              )}
              style={{
                transform: t.leaving ? undefined : `translateY(${hover ? -i * 76 : -i * 10}px) scale(${stacked ? 1 - i * 0.05 : 1})`,
                zIndex: 50 - i,
                opacity: !hover && i > 2 ? 0 : undefined,
              }}
            >
              <Icon className={cn("mt-0.5 size-5 shrink-0", TINT[t.kind])} />
              <div className={cn("min-w-0 flex-1 transition-opacity", stacked && "opacity-0")}>
                <p className="text-sm font-semibold">{t.title}</p>
                {t.description && <p className="mt-0.5 text-sm text-muted-foreground">{t.description}</p>}
              </div>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => remove(t.id)}
                className="-mt-1 -mr-1 inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </li>
          );
        })}
      </ol>
    </ToastContext.Provider>
  );
}

export default ToastProvider;
