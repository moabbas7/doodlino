"use client";
import { useEffect } from "react";
import { CopyButton } from "@/components/CopyButton";
import { SaveButton } from "@/components/SaveButton";
import { codeOf, loadComponentData, promptOf } from "@/lib/copy";

/** Copy prompt (the main button), Copy code and Save. The text is fetched when the browser is idle, so the click is instant. */
export function ActionButtons({ slug, name }: { slug: string; name: string }) {
  const warm = () => { loadComponentData(slug).catch(() => {}); };
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const go = () => { loadComponentData(slug).catch(() => {}); };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(go, { timeout: 3000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = setTimeout(go, 1200);
    return () => clearTimeout(t);
  }, [slug]);

  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
      <CopyButton text={() => promptOf(slug)} label="Copy prompt" what="Prompt" className="btn btn-main col-span-2 sm:min-w-[9.75rem]" onHover={warm} />
      <CopyButton text={() => codeOf(slug)} label="Copy code" what="Code" className="btn btn-soft sm:min-w-[8.75rem]" onHover={warm} />
      <SaveButton slug={slug} name={name} className="btn btn-soft sm:min-w-[6.25rem]" />
    </div>
  );
}
