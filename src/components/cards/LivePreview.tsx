"use client";
import { useEffect, useRef, useState } from "react";
import { previewUrl, SANDBOX } from "@/lib/site";
import { useTheme } from "@/lib/theme";

/** A live preview drawn at desktop size (1200 x 750) and scaled down to fill its box exactly. Not interactive. */
export function ScaledPreview({ slug, title, onReady }: { slug: string; title: string; onReady?: () => void }) {
  const theme = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [src] = useState(() => previewUrl(slug, theme, true)); // later theme changes arrive by message
  useEffect(() => {
    const el = box.current; if (!el) return;
    const fit = () => setScale(el.clientWidth / 1200);
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="pointer-events-none absolute inset-0 overflow-hidden">
      {scale > 0 && (
        <iframe data-preview src={src} title={`${title} live preview`} sandbox={SANDBOX} tabIndex={-1} aria-hidden onLoad={onReady}
          className="absolute left-0 top-0 origin-top-left border-0" style={{ width: 1200, height: 750, transform: `scale(${scale})` }} />
      )}
    </div>
  );
}
