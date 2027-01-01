"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowDown } from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

export interface ParallaxImage {
  src: string;
  alt: string;
}

export interface TieredZoomParallaxProps {
  /** Up to 7 images. The first one sits in the middle and fills the screen at the end. */
  images?: ParallaxImage[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  outroTitle?: string;
  outroText?: string;
  className?: string;
}

const DEFAULT_IMAGES: ParallaxImage[] = [
  { src: "https://picsum.photos/seed/fjord/1600/1000", alt: "Fjord between steep green cliffs" },
  { src: "https://picsum.photos/seed/dunes/900/700", alt: "Wind-shaped desert dunes" },
  { src: "https://picsum.photos/seed/alpine/700/1000", alt: "Alpine ridge at sunrise" },
  { src: "https://picsum.photos/seed/harbor/900/700", alt: "Quiet harbour with fishing boats" },
  { src: "https://picsum.photos/seed/forest/800/700", alt: "Misty pine forest" },
  { src: "https://picsum.photos/seed/glacier/1000/700", alt: "Blue glacier wall" },
  { src: "https://picsum.photos/seed/canyon/600/600", alt: "Red canyon at dusk" },
];

/** Box for each layer around the centre of the screen, and how far it zooms. */
const LAYERS: { box: string; scale: number }[] = [
  { box: "h-[25vh] w-[25vw]", scale: 4 },
  { box: "-top-[30vh] left-[5vw] h-[30vh] w-[35vw]", scale: 5 },
  { box: "-top-[10vh] -left-[25vw] h-[45vh] w-[20vw]", scale: 6 },
  { box: "left-[27.5vw] h-[25vh] w-[25vw]", scale: 5 },
  { box: "top-[27.5vh] left-[5vw] h-[25vh] w-[20vw]", scale: 6 },
  { box: "top-[27.5vh] -left-[22.5vw] h-[25vh] w-[30vw]", scale: 8 },
  { box: "top-[22.5vh] left-[25vw] h-[15vh] w-[15vw]", scale: 9 },
];

function ZoomLayer({
  image,
  index,
  progress,
  reduce,
}: {
  image: ParallaxImage;
  index: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const layer = LAYERS[index];
  const scale = useTransform(progress, [0, 1], [1, reduce ? 1 : layer.scale]);
  const radius = useTransform(progress, [0, 0.85], [index === 0 ? 18 : 14, index === 0 ? 0 : 6]);
  return (
    <motion.div style={{ scale }} className="absolute inset-0 flex items-center justify-center will-change-transform">
      <motion.div style={{ borderRadius: radius }} className={cn("relative overflow-hidden bg-muted shadow-2xl", layer.box)}>
        <img
          src={image.src}
          alt={image.alt}
          width={1200}
          height={800}
          loading={index === 0 ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          className="size-full object-cover"
        />
      </motion.div>
    </motion.div>
  );
}

export default function TieredZoomParallax({
  images = DEFAULT_IMAGES,
  eyebrow = "Field Notes · Issue 07",
  title = "Seven places that taught us to slow down",
  subtitle = "Scroll to step inside. Every frame was shot on a single 35mm lens across four winters.",
  outroTitle = "The north, up close",
  outroText = "A 212-page photo book with essays from the crew. Printed on uncoated paper, shipping in March.",
  className,
}: TieredZoomParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const captionOpacity = useTransform(scrollYProgress, [0.75, 0.95], [0, 1]);
  const captionY = useTransform(scrollYProgress, [0.75, 0.95], [24, 0]);
  const shown = images.slice(0, LAYERS.length);

  return (
    <div className={cn("w-full overflow-x-clip bg-background text-foreground", className)}>
      <header className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 py-20 text-center">
        <p className="text-xs font-semibold tracking-[0.25em] text-muted-foreground uppercase">{eyebrow}</p>
        <h1 className="mt-4 text-[clamp(2.2rem,6vw,4.5rem)] leading-[1.02] font-semibold tracking-tight text-balance">{title}</h1>
        <p className="mt-5 max-w-xl text-pretty text-muted-foreground">{subtitle}</p>
        <span className="mt-10 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-medium text-muted-foreground">
          <ArrowDown className={cn("size-3.5", !reduce && "animate-bounce")} aria-hidden /> Scroll
        </span>
      </header>

      <section ref={ref} aria-label="Photo gallery" className="relative h-[300vh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          {shown.map((image, i) => (
            <ZoomLayer key={image.src} image={image} index={i} progress={scrollYProgress} reduce={reduce} />
          ))}
          <motion.div
            style={{ opacity: captionOpacity, y: captionY }}
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent px-6 pt-24 pb-10 text-white sm:px-12"
          >
            <p className="text-xs font-semibold tracking-[0.25em] uppercase opacity-80">Now showing</p>
            <p className="mt-2 max-w-xl text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{shown[0]?.alt}</p>
          </motion.div>
        </div>
      </section>

      <footer className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 py-20 text-center">
        <h2 className="text-[clamp(1.8rem,4vw,3rem)] font-semibold tracking-tight text-balance">{outroTitle}</h2>
        <p className="mt-4 text-pretty text-muted-foreground">{outroText}</p>
        <a
          href="#preorder"
          className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Pre-order for $48
        </a>
      </footer>
    </div>
  );
}
