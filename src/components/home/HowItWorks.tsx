import { Check, Search } from "lucide-react";

const tile = "rounded-[14px] bg-raised shadow-raised";

function FindMock() {
  return (
    <div className={`${tile} w-full max-w-[17rem] p-2`}>
      <div className="flex h-9 items-center gap-2 px-2 text-[0.8125rem]"><Search className="size-3.5 text-soft" />pricing<span className="-ml-1.5 h-4 w-px bg-ink" /></div>
      <div className="rounded-[10px] bg-panel px-3 py-2 text-[0.8125rem] font-semibold">Pricing table</div>
      <div className="px-3 py-2 text-[0.8125rem] font-semibold">Pricing slider</div>
      <div className="px-3 py-2 text-[0.8125rem] font-semibold">Pricing toggle</div>
    </div>
  );
}
function CopyMock() {
  return (
    <div className={`${tile} w-full max-w-[17rem] p-4`}>
      <div className="font-mono text-[0.6875rem] text-soft">pricing-table.tsx</div>
      <div className="mt-3 space-y-2">
        <div className="h-1.5 w-4/5 rounded-full bg-panel" /><div className="h-1.5 w-3/5 rounded-full bg-panel" /><div className="h-1.5 w-2/3 rounded-full bg-panel" />
      </div>
      <div className="mt-4 flex gap-2 text-[0.75rem] font-semibold">
        <span className="inline-flex h-7 items-center gap-1 rounded-full bg-ink px-3 text-bg"><Check className="size-3" />Copied</span>
        <span className="inline-flex h-7 items-center rounded-full bg-panel px-3">Copy prompt</span>
      </div>
    </div>
  );
}
function ShipMock() {
  return (
    <div className="flex w-full max-w-[17rem] flex-col gap-2.5 text-[0.75rem] leading-snug">
      <div className="ml-auto max-w-[85%] rounded-[14px] rounded-br-[4px] bg-ink px-3 py-2 text-bg">Add this pricing table to my page.</div>
      <div className={`${tile} mr-auto max-w-[85%] rounded-bl-[4px] px-3 py-2`}><span className="font-semibold">Done.</span> <span className="text-soft">It is in components/ui and already on your page.</span></div>
    </div>
  );
}

const STEPS = [
  { title: "Find it", text: "Ask the chat finder, search, or pick a category. Every component plays live before you take it.", Mock: FindMock },
  { title: "Copy it", text: "Take the full code with its install command. Or copy one prompt that carries everything.", Mock: CopyMock },
  { title: "Ship it", text: "Paste the prompt into your AI editor, or drop the file into components/ui yourself.", Mock: ShipMock },
];

export function HowItWorks() {
  return (
    <ol className="grid gap-x-6 gap-y-10 md:grid-cols-3">
      {STEPS.map(({ title, text, Mock }, i) => (
        <li key={title} className="min-w-0">
          <div aria-hidden className="grid h-52 place-items-center overflow-hidden rounded-[20px] bg-panel p-5"><Mock /></div>
          <h3 className="mt-4 flex items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.015em]">
            <span className="grid size-6 place-items-center rounded-full bg-pink text-[0.8125rem] font-bold text-main-ink"><span className="sr-only">Step </span>{i + 1}</span>
            {title}
          </h3>
          <p className="mt-2 max-w-[22rem] text-[0.9375rem] leading-relaxed text-soft">{text}</p>
        </li>
      ))}
    </ol>
  );
}
