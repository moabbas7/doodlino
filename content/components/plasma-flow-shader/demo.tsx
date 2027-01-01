"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Play } from "lucide-react";
import PlasmaFlowShader from "@/components/ui/plasma-flow-shader";

export default function Demo() {
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <PlasmaFlowShader className="flex min-h-svh items-center justify-center">
      <section className="mx-auto flex max-w-3xl flex-col items-center px-5 py-24 text-center">
        <motion.span
          {...rise(0.1)}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85 backdrop-blur-md"
        >
          <span className="size-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_2px_rgba(110,231,183,0.7)]" />
          Lumen Render 3.2 is live
        </motion.span>
        <motion.h1
          {...rise(0.2)}
          className="mt-6 text-[clamp(2.3rem,6vw,4.5rem)] leading-[1.02] font-semibold tracking-tight text-balance"
        >
          Real-time visuals for every screen you ship
        </motion.h1>
        <motion.p {...rise(0.3)} className="mt-5 max-w-xl text-base text-pretty text-white/70 sm:text-lg">
          Stream GPU-rendered scenes to 4,800 devices at 60 fps, with one SDK and zero native code.
        </motion.p>
        <motion.div {...rise(0.4)} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a
            href="#"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-neutral-950 transition-transform outline-none hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
          >
            Start building <ArrowRight className="size-4" aria-hidden />
          </a>
          <a
            href="#"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-semibold text-white backdrop-blur-md transition-colors outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
          >
            <Play className="size-4" aria-hidden /> Watch the 2 min demo
          </a>
        </motion.div>
      </section>
    </PlasmaFlowShader>
  );
}
