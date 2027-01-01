"use client";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Code2, ExternalLink, Eye, Maximize2, Minimize2, Monitor, RotateCw, Smartphone, Tablet } from "lucide-react";
import { previewUrl, SANDBOX } from "@/lib/site";
import { loadComponentData } from "@/lib/copy";
import { useTheme } from "@/lib/theme";
import { CodeView } from "./CodeView";
import { tabKeys } from "./tabKeys";

type Tab = "preview" | "code";
type Size = "desktop" | "tablet" | "phone";
const TABS: readonly Tab[] = ["preview", "code"];
const SIZES: { id: Size; label: string; width: number | null; Icon: typeof Monitor }[] = [
  { id: "desktop", label: "Desktop size", width: null, Icon: Monitor },
  { id: "tablet", label: "Tablet size, 768 wide", width: 768, Icon: Tablet },
  { id: "phone", label: "Phone size, 390 wide", width: 390, Icon: Smartphone },
];
const iconBtn = "grid size-9 place-items-center rounded-full text-soft transition-colors duration-150 hover:bg-panel hover:text-ink";
const nowTheme = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");

/** The big panel: Preview and Code tabs, the size switch, reload, new tab and full screen. */
export function PreviewPanel({ slug, name }: { slug: string; name: string }) {
  const id = useId();
  const theme = useTheme();
  const panel = useRef<HTMLDivElement>(null);
  const frameBox = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>("preview");
  const [size, setSize] = useState<Size>("desktop");
  const [src, setSrc] = useState<string | null>(null); // set once the panel is near the screen
  const [run, setRun] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [full, setFull] = useState<false | "native" | "overlay">(false);

  // Start the live preview only when the panel is close to the screen.
  useEffect(() => {
    const el = panel.current; if (!el) return;
    const start = () => setSrc(previewUrl(slug, nowTheme()));
    if (typeof IntersectionObserver === "undefined") { start(); return; }
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { start(); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [slug]);

  // The real size of the frame, for the readout.
  useEffect(() => {
    const el = frameBox.current; if (!el || typeof ResizeObserver === "undefined") return;
    const read = () => { const w = Math.round(el.clientWidth), h = Math.round(el.clientHeight); if (w && h) setDims((d) => (d && d.w === w && d.h === h ? d : { w, h })); };
    read();
    const ro = new ResizeObserver(read); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Full screen: follow the browser, and let Escape close the fallback overlay.
  useEffect(() => {
    const onChange = () => setFull((f) => (document.fullscreenElement === panel.current ? "native" : f === "native" ? false : f));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  useEffect(() => {
    if (full !== "overlay") return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); };
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = before; };
  }, [full]);

  const toggleFull = useCallback(() => {
    const el = panel.current; if (!el) return;
    if (full === "native") { document.exitFullscreen?.().catch(() => {}); return; }
    if (full === "overlay") { setFull(false); return; }
    if (document.fullscreenEnabled && el.requestFullscreen) el.requestFullscreen().catch(() => setFull("overlay"));
    else setFull("overlay");
  }, [full]);

  const reload = () => { setLoaded(false); setSrc(previewUrl(slug, nowTheme())); setRun((n) => n + 1); };
  const warmCode = () => { loadComponentData(slug).catch(() => {}); };
  const width = SIZES.find((s) => s.id === size)?.width ?? null;
  const onPreview = tab === "preview";
  const tabs = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useEffect(() => {
    const el = tabs.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
  }, [tab]);

  return (
    <div ref={panel} data-full={full || undefined}
      className={`flex flex-col overflow-hidden border-line bg-bg ${full ? "" : "rounded-[20px] border"} ${full === "overlay" ? "fixed inset-0 z-[90]" : ""} ${full === "native" ? "size-full" : ""}`}>
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3 py-2 md:grid md:grid-cols-[1fr_auto_1fr]">
        <div ref={tabs} role="tablist" aria-label="Preview or code" className="relative flex w-fit rounded-full bg-panel p-1" onKeyDown={(e) => tabKeys(e, TABS, tab, setTab)}>
          {pill && <span aria-hidden className="tab-pill my-1" style={{ width: pill.w, transform: `translateX(${pill.x}px)` }} />}
          {TABS.map((t) => (
            <button key={t} type="button" role="tab" id={`${id}-tab-${t}`} aria-selected={tab === t} aria-controls={`${id}-panel-${t}`} tabIndex={tab === t ? 0 : -1}
              onClick={() => setTab(t)} onPointerEnter={t === "code" ? warmCode : undefined} onFocus={t === "code" ? warmCode : undefined}
              className={`relative z-[1] flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[0.9375rem] font-medium transition-colors duration-150 ${tab === t ? (pill ? "text-ink" : "bg-raised text-ink shadow-raised") : "text-soft hover:text-ink"}`}>
              {t === "preview" ? <Eye className="size-4" aria-hidden /> : <Code2 className="size-4" aria-hidden />}
              {t === "preview" ? "Preview" : "Code"}
            </button>
          ))}
        </div>

        <div className={`hidden items-center gap-3 md:flex ${onPreview ? "" : "invisible"}`}>
          <div role="group" aria-label="Preview size" className="flex rounded-full bg-panel p-1">
            {SIZES.map(({ id: s, label, Icon }) => (
              <button key={s} type="button" aria-label={label} title={label} aria-pressed={size === s} onClick={() => setSize(s)}
                className={`grid h-8 w-9 place-items-center rounded-full transition-colors duration-150 ${size === s ? "bg-raised text-ink shadow-raised" : "text-soft hover:text-ink"}`}>
                <Icon className="size-4" aria-hidden />
              </button>
            ))}
          </div>
          <span className="min-w-[6.5rem] font-mono text-[0.75rem] tabular-nums text-soft" aria-live="polite">
            {dims ? <>{dims.w} × {dims.h}<span className="sr-only"> pixels</span></> : null}
          </span>
        </div>

        <div className="flex items-center justify-end gap-0.5">
          <button type="button" onClick={reload} aria-label="Reload the preview" title="Reload" className={`${iconBtn} ${onPreview ? "" : "invisible"}`}><RotateCw className="size-4" aria-hidden /></button>
          <a href={previewUrl(slug, theme)} target="_blank" rel="noreferrer" aria-label={`Open the ${name} preview in a new tab`} title="Open in a new tab" className={iconBtn}><ExternalLink className="size-4" aria-hidden /></a>
          <button type="button" onClick={toggleFull} aria-pressed={!!full} aria-label={full ? "Leave full screen" : "Full screen"} title={full ? "Leave full screen (Esc)" : "Full screen"} className={iconBtn}>
            {full ? <Minimize2 className="size-4" aria-hidden /> : <Maximize2 className="size-4" aria-hidden />}
          </button>
        </div>
      </div>

      <div role="tabpanel" id={`${id}-panel-preview`} aria-labelledby={`${id}-tab-preview`} hidden={!onPreview}
        className={`relative justify-center overflow-hidden bg-stage ${onPreview ? "flex" : ""} ${full ? "min-h-0 flex-1" : "h-[540px]"}`}>
        <div ref={frameBox} className={`relative h-full max-w-full bg-stage transition-[width] duration-300 ease-out ${width ? "border-x border-line" : ""}`} style={{ width: width ?? "100%" }}>
          {!loaded && (
            <div className="absolute inset-0 grid place-items-center" role="status">
              <div className="w-[min(70%,22rem)] animate-pulse space-y-3" aria-hidden>
                <div className="h-5 w-2/3 rounded-md bg-line" />
                <div className="h-3.5 w-full rounded-md bg-line" />
                <div className="h-24 w-full rounded-[14px] bg-line" />
              </div>
              <span className="sr-only">Loading the live preview</span>
            </div>
          )}
          {src && (
            <iframe key={run} data-preview src={src} title={`${name} live preview`} sandbox={SANDBOX} allow="clipboard-write; fullscreen" loading="lazy" onLoad={() => setLoaded(true)}
              className={`absolute inset-0 size-full border-0 transition-opacity duration-200 ${loaded ? "opacity-100" : "opacity-0"}`} />
          )}
        </div>
      </div>

      <div role="tabpanel" id={`${id}-panel-code`} aria-labelledby={`${id}-tab-code`} hidden={onPreview} className={onPreview ? "" : full ? "page-in flex min-h-0 flex-1 flex-col" : "page-in"}>
        <CodeView slug={slug} active={!onPreview} fill={!!full} />
      </div>
    </div>
  );
}
