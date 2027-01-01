"use client";
import { useEffect, useId, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { loadComponentData, type ComponentData } from "@/lib/copy";
import { tabKeys } from "./tabKeys";

const WIDTHS = ["72%", "48%", "84%", "60%", "36%", "78%", "54%", "66%", "42%", "80%", "30%", "58%"];

/** The code, one file at a time. Loads the first time it is shown. */
export function CodeView({ slug, active, fill }: { slug: string; active: boolean; fill: boolean }) {
  const id = useId();
  const [data, setData] = useState<ComponentData | null>(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active || data) return;
    let alive = true;
    loadComponentData(slug).then((d) => { if (alive) { setData(d); setFailed(false); } }).catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [active, data, slug, attempt]);

  const box = fill ? "min-h-0 flex-1" : "h-[540px]";

  if (failed && !data) {
    return (
      <div className={`${box} grid place-items-center bg-bg p-6 text-center`}>
        <div>
          <p className="font-semibold">The code got lost on the way.</p>
          <p className="mt-1 text-[0.9375rem] text-soft">Check your connection, then give it another go.</p>
          <button type="button" className="btn btn-soft mt-4" onClick={() => { setFailed(false); setAttempt((n) => n + 1); }}>Try again</button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={`${box} overflow-hidden bg-bg p-5`} role="status" aria-label="Loading the code">
        <div className="skeleton h-9 w-56 animate-pulse" />
        <div className="mt-6 space-y-3">
          {WIDTHS.map((w, i) => <div key={i} className="skeleton h-3.5 animate-pulse !rounded-md" style={{ width: w }} />)}
        </div>
      </div>
    );
  }

  const files = data.files;
  const file = files[Math.min(shown, files.length - 1)];
  const ids = files.map((_, i) => i);
  const short = (p: string) => p.split("/").pop() ?? p;

  return (
    <div className={`${box} flex flex-col bg-bg`}>
      <div className="flex shrink-0 items-center gap-3 border-b border-line px-3 py-2 sm:px-4">
        {files.length > 1 ? (
          <div role="tablist" aria-label="Files" className="-my-1 flex min-w-0 flex-1 gap-1 overflow-x-auto py-1" onKeyDown={(e) => tabKeys(e, ids, shown, setShown)}>
            {files.map((f, i) => (
              <button key={f.path} type="button" role="tab" id={`${id}-t${i}`} aria-selected={i === shown} aria-controls={`${id}-p`} tabIndex={i === shown ? 0 : -1} title={f.path}
                onClick={() => setShown(i)}
                className={`h-9 shrink-0 rounded-full px-3.5 font-mono text-[0.8125rem] transition-colors duration-150 ${i === shown ? "bg-panel text-ink" : "text-soft hover:text-ink"}`}>
                {short(f.path)}
              </button>
            ))}
          </div>
        ) : (
          <p className="min-w-0 flex-1 truncate font-mono text-[0.8125rem] text-soft">{file.path}</p>
        )}
        <CopyButton text={file.code} label="Copy" what="Code" className="btn btn-soft !h-9 shrink-0 !px-3.5 !text-[0.875rem] min-w-[5.75rem]" />
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pt-3 text-[0.8125rem] text-soft sm:px-5">
        <span className="min-w-0 truncate font-mono">{file.path}</span>
        {file.demo && <span className="shrink-0">The usage example</span>}
      </div>
      <div role="tabpanel" id={`${id}-p`} aria-labelledby={files.length > 1 ? `${id}-t${shown}` : undefined} aria-label={files.length > 1 ? undefined : `Code of ${file.path}`} tabIndex={0}
        className="code-scroll min-h-0 flex-1 overflow-auto px-4 pb-5 pt-3 sm:px-5 [&_pre]:w-max [&_pre]:min-w-full [&_pre]:outline-none">
        {file.html
          ? <div dangerouslySetInnerHTML={{ __html: file.html }} />
          : <pre className="font-mono text-[13px] leading-[1.6] [tab-size:2]"><code>{file.code}</code></pre>}
      </div>
    </div>
  );
}
