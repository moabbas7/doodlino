"use client";
import { useEffect, useState } from "react";
import { Doodlino } from "@/components/doodlino/Doodlino";

const EVENT = "doodlino:copied";
export const showCopied = (what = "") => window.dispatchEvent(new CustomEvent(EVENT, { detail: what }));

/** Doodlino gives a thumbs up for 2 seconds whenever something is copied. */
export function CopiedToast() {
  const [msg, setMsg] = useState<{ what: string; id: number } | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (e: Event) => { clearTimeout(t); setMsg({ what: (e as CustomEvent<string>).detail, id: Date.now() }); t = setTimeout(() => setMsg(null), 2000); };
    window.addEventListener(EVENT, on);
    return () => { window.removeEventListener(EVENT, on); clearTimeout(t); };
  }, []);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex justify-center px-4">
      {msg && (
        <div key={msg.id} className="flex items-center gap-2 on-main rounded-full border-2 border-[#0d0d0d] py-1.5 pl-2 pr-5 text-[0.9375rem] font-bold [animation:toast-in_220ms_ease-out]">
          <Doodlino pose="copied" size={44} />
          <span>{msg.what ? `${msg.what} copied` : "Copied"}</span>
        </div>
      )}
      <style>{`@keyframes toast-in{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
