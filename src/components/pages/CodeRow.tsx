import { CopyButton } from "@/components/CopyButton";

/** One command in a grey rounded row. A long line scrolls inside the row, never the page. */
export function CodeRow({ code, label = "Copy" }: { code: string; label?: string }) {
  return (
    <div className="mt-4 flex items-center gap-2 rounded-[14px] bg-panel py-2 pl-4 pr-2">
      <pre tabIndex={0} aria-label={`Command: ${code}`} className="min-w-0 flex-1 overflow-x-auto whitespace-pre py-1.5 font-mono text-[0.8125rem] leading-6 text-ink"><code>{code}</code></pre>
      <CopyButton text={code} label={label} what="Command" className="btn h-9 shrink-0 bg-raised px-3 text-[0.8125rem] text-ink shadow-raised hover:bg-bg" />
    </div>
  );
}

/** A few lines of code. Scrolls sideways inside its own box on small screens. */
export function CodeBlock({ code, label }: { code: string; label: string }) {
  return (
    <div className="relative mt-4 rounded-[14px] bg-panel">
      <pre tabIndex={0} aria-label={label} className="overflow-x-auto whitespace-pre p-4 pr-24 font-mono text-[0.8125rem] leading-6 text-ink"><code>{code}</code></pre>
      <div className="absolute right-2 top-2">
        <CopyButton text={code} label="Copy" what="Code" className="btn h-9 bg-raised px-3 text-[0.8125rem] text-ink shadow-raised hover:bg-bg" />
      </div>
    </div>
  );
}
