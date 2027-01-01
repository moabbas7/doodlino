"use client";

import PointerGlowBorder, { GlowFeature, glowIcons } from "@/components/ui/pointer-glow-border";

const { Cpu, Gauge, Lock, Sparkles, Workflow } = glowIcons;

export default function Demo() {
  return (
    <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-4 px-4 py-10 sm:grid-cols-2 md:grid-cols-3 md:grid-rows-2">
      <PointerGlowBorder className="md:col-span-2" restingOpacity={0.5} initialAngle={300}>
        <GlowFeature icon={Sparkles} title="Autocomplete that reads the whole repo" body="Suggestions draw on every file in your workspace, not just the open tab, so imports and types line up the first time." />
      </PointerGlowBorder>
      <PointerGlowBorder restingOpacity={0.35} initialAngle={200}>
        <GlowFeature icon={Gauge} title="38 ms median latency" body="Completions stream from the nearest of 14 regions." />
      </PointerGlowBorder>
      <PointerGlowBorder>
        <GlowFeature icon={Lock} title="Private by default" body="Code never leaves your VPC on the Enterprise plan." />
      </PointerGlowBorder>
      <PointerGlowBorder restingOpacity={0.35} initialAngle={40}>
        <GlowFeature icon={Workflow} title="Multi-file edits" body="Describe a refactor once and review the diff across 40 files." />
      </PointerGlowBorder>
      <PointerGlowBorder>
        <GlowFeature icon={Cpu} title="Runs on your GPUs" body="Bring your own model weights and serve them in-house." />
      </PointerGlowBorder>
    </div>
  );
}
