"use client";
import { useEffect, useRef, useState } from "react";
import { asset, still } from "@/lib/site";
import { useReducedMotion, useTheme } from "@/lib/theme";

type Props = { cover: string; loop?: string; own?: boolean; imgClass?: string };

/**
 * A category picture that moves. The still picture shows first; a short silent loop fades in over it once it can play.
 * The video is only fetched when the card is on screen, and it pauses when the card leaves.
 * Reduced motion, or a video that cannot play, keeps the still.
 * own: the category has its own still (a loop zoomed in on a small component), so the still matches the video.
 */
export function LoopPicture({ cover, loop, own, imgClass = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const theme = useTheme();
  const reduced = useReducedMotion();
  const [seen, setSeen] = useState(false);   // has been on screen: the video may load
  const [near, setNear] = useState(false);   // is on screen now: the video may play
  const [ready, setReady] = useState("");    // which file is showing
  const [failed, setFailed] = useState(false);
  const file = loop ? `/loops/${loop}${theme === "dark" ? "-dark" : ""}` : "";
  const on = !!file && seen && !reduced && !failed;

  useEffect(() => {
    const el = box.current;
    if (!el || !loop || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => { setNear(e.isIntersecting); if (e.isIntersecting) setSeen(true); }, { rootMargin: "80px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [loop]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (near && !document.hidden) v.play().catch(() => {}); else v.pause();
  }, [near, on, file, ready]);

  const img = `absolute inset-0 size-full object-cover ${imgClass}`;
  return (
    <div ref={box} className="absolute inset-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={own && loop ? asset(`/loops/${loop}.webp`) : still(cover)} alt="" width={800} height={500} loading="lazy" decoding="async" className={`${img} dark:hidden`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={own && loop ? asset(`/loops/${loop}-dark.webp`) : still(cover, true)} alt="" width={800} height={500} loading="lazy" decoding="async" className={`${img} hidden dark:block`} />
      {on && (
        <video key={file} ref={video} muted loop playsInline preload="auto" aria-hidden tabIndex={-1} disablePictureInPicture
          onCanPlay={() => setReady(file)}
          className={`${img} pointer-events-none transition-opacity duration-500 ${ready === file ? "opacity-100" : "opacity-0"}`}>
          <source src={asset(file + ".webm")} type="video/webm" />
          <source src={asset(file + ".mp4")} type="video/mp4" onError={() => setFailed(true)} />
        </video>
      )}
    </div>
  );
}
