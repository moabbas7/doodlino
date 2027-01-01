import FlowingGradientStrokes from "@/components/ui/flowing-gradient-strokes";

export default function Demo() {
  return (
    <FlowingGradientStrokes duration={4.5} lines={10}>
      <div className="mx-auto max-w-2xl px-6 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden />
          Streamline 3.0 is out
        </span>
        <h1 className="mt-6 text-[clamp(2.2rem,6vw,4rem)] font-semibold leading-[1.05] tracking-tight text-balance">
          Every pipeline, flowing in one place
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-pretty text-base text-muted-foreground sm:text-lg">
          Route events from 140 sources into your warehouse in real time. No brittle scripts, no midnight pages.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="#start"
            className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Start free trial
          </a>
          <a
            href="#docs"
            className="inline-flex h-11 items-center rounded-full border bg-background/70 px-6 text-sm font-medium backdrop-blur outline-none transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Read the docs
          </a>
        </div>
      </div>
    </FlowingGradientStrokes>
  );
}
