"use client";

import { useEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type SVGProps } from "react";
import { cn } from "@/lib/utils";

export interface CloudIcon {
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Colour shown on hover; grayscale until then. */
  color?: string;
  href?: string;
}

export interface OrbitIconCloudProps {
  icons: CloudIcon[];
  /** Diameter in px; shrinks to fit narrow screens. */
  size?: number;
  /** Degrees per second when idle. */
  speed?: number;
  label?: string;
  className?: string;
}

/**
 * Icons spread evenly on a slowly turning 3D sphere. Drag to spin it, hover an icon to bring out its
 * colour. With reduced motion the sphere holds still; keyboard users get a plain list of links.
 */
export default function OrbitIconCloud({ icons, size = 360, speed = 12, label = "Tools we work with", className }: OrbitIconCloudProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLElement | null)[]>([]);
  const rot = useRef({ x: -0.3, y: 0, vx: 0, vy: (speed * Math.PI) / 180 / 60 });
  const [dim, setDim] = useState(size);

  // Even spread on a sphere (Fibonacci lattice).
  const points = useMemo(() => {
    const n = icons.length;
    return icons.map((_, i) => {
      const y = 1 - (i / Math.max(n - 1, 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = i * Math.PI * (3 - Math.sqrt(5));
      return { x: Math.cos(t) * r, y, z: Math.sin(t) * r };
    });
  }, [icons]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setDim(Math.min(size, e?.contentRect.width ?? size)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [size]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = (speed * Math.PI) / 180 / 60;
    let raf = 0;
    let dragging = false;
    let last = { x: 0, y: 0 };
    const el = wrap.current;

    const place = () => {
      const r = rot.current;
      const cy = Math.cos(r.y), sy = Math.sin(r.y), cx = Math.cos(r.x), sx = Math.sin(r.x);
      const R = dim / 2 - 28;
      points.forEach((p, i) => {
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const node = nodes.current[i];
        if (!node) return;
        const scale = 0.62 + ((z2 + 1) / 2) * 0.58;
        node.style.transform = `translate(-50%, -50%) translate3d(${(x1 * R).toFixed(1)}px, ${(y2 * R).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        node.style.opacity = (0.25 + ((z2 + 1) / 2) * 0.75).toFixed(2);
        node.style.zIndex = String(Math.round((z2 + 1) * 100));
      });
    };

    const loop = () => {
      const r = rot.current;
      if (!dragging) {
        r.vy += (base - r.vy) * 0.02;
        r.vx *= 0.95;
      }
      r.y += r.vy;
      r.x = Math.max(-1.2, Math.min(1.2, r.x + r.vx));
      place();
      raf = requestAnimationFrame(loop);
    };

    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a")) return;
      dragging = true;
      last = { x: e.clientX, y: e.clientY };
      el?.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      rot.current.vy = (e.clientX - last.x) * 0.004;
      rot.current.vx = -(e.clientY - last.y) * 0.004;
      last = { x: e.clientX, y: e.clientY };
    };
    const up = () => (dragging = false);

    place();
    if (!reduce) raf = requestAnimationFrame(loop);
    el?.addEventListener("pointerdown", down);
    el?.addEventListener("pointermove", move);
    el?.addEventListener("pointerup", up);
    el?.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      el?.removeEventListener("pointerdown", down);
      el?.removeEventListener("pointermove", move);
      el?.removeEventListener("pointerup", up);
      el?.removeEventListener("pointercancel", up);
    };
  }, [points, dim, speed]);

  return (
    <div className={cn("w-full", className)} style={{ maxWidth: size }}>
      <div ref={wrap} className="relative mx-auto aspect-square w-full cursor-grab touch-pan-y select-none active:cursor-grabbing" role="img" aria-label={`${label}: ${icons.map((i) => i.label).join(", ")}`}>
        <div aria-hidden="true" className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--muted),transparent_70%)]" />
        {icons.map(({ label: name, icon: Icon, color, href }, i) => {
          const Tag = href ? "a" : "span";
          return (
            <Tag
              key={name}
              ref={(el: HTMLElement | null) => { nodes.current[i] = el; }}
              {...(href ? { href, tabIndex: -1 } : {})}
              title={name}
              style={color ? ({ "--c": color } as CSSProperties) : undefined}
              aria-hidden="true"
              className="group absolute left-1/2 top-1/2 grid size-12 place-items-center rounded-2xl border border-border bg-card shadow-sm will-change-transform"
            >
              <Icon className="size-6 text-muted-foreground transition-colors duration-300 group-hover:text-[color:var(--c,var(--foreground))]" />
              <span className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ boxShadow: color ? `inset 0 0 0 1.5px ${color}` : undefined }} />
            </Tag>
          );
        })}
      </div>
      <ul className="sr-only">
        {icons.map((i) => (
          <li key={i.label}>{i.href ? <a href={i.href}>{i.label}</a> : i.label}</li>
        ))}
      </ul>
    </div>
  );
}
