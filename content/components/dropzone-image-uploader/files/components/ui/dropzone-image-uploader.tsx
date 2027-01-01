"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, ImagePlus, RotateCcw, Trash2, TriangleAlert, UploadCloud } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type UploadStatus = "uploading" | "done" | "error";

export interface UploadedImage {
  id: string;
  /** Missing for images passed in through `initialImages`. */
  file?: File;
  name: string;
  size: number;
  previewUrl: string;
  progress: number;
  status: UploadStatus;
  error?: string;
}

export interface UseImageUploadOptions {
  /** Accepted MIME types, e.g. "image/*" or "image/png,image/jpeg". */
  accept?: string;
  /** Max file size in bytes. */
  maxSize?: number;
  /** Max number of files kept in the list. */
  maxFiles?: number;
  /** How long the simulated upload takes, in ms. Replace with a real uploader via `upload`. */
  simulatedDuration?: number;
  /** Optional real upload. Report progress 0-100 through the callback. */
  upload?: (file: File, onProgress: (p: number) => void) => Promise<void>;
  /** Images already uploaded, shown as finished items. */
  initialImages?: { name: string; size: number; url: string }[];
  onFilesChange?: (files: UploadedImage[]) => void;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function matchesAccept(file: File, accept: string) {
  if (!accept || accept === "*") return true;
  return accept
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .some((rule) => {
      if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
      if (rule.endsWith("/*")) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
      return file.type.toLowerCase() === rule;
    });
}

let counter = 0;

/** Headless hook: validation, previews, progress and cleanup for image uploads. */
export function useImageUpload({
  accept = "image/*",
  maxSize = 5 * 1024 * 1024,
  maxFiles = 6,
  simulatedDuration = 1600,
  upload,
  initialImages,
  onFilesChange,
}: UseImageUploadOptions = {}) {
  const [files, setFiles] = useState<UploadedImage[]>(() =>
    (initialImages ?? []).map((img, i) => ({
      id: `initial-${i}`,
      name: img.name,
      size: img.size,
      previewUrl: img.url,
      progress: 100,
      status: "done" as const,
    })),
  );
  const [rejected, setRejected] = useState<string | null>(null);
  const timers = useRef(new Map<string, number>());
  const urls = useRef(new Set<string>());
  const changeRef = useRef(onFilesChange);
  const firstRun = useRef(true);

  useEffect(() => {
    changeRef.current = onFilesChange;
  }, [onFilesChange]);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    changeRef.current?.(files);
  }, [files]);

  const update = useCallback((fn: (prev: UploadedImage[]) => UploadedImage[]) => setFiles(fn), []);

  const patch = useCallback(
    (id: string, data: Partial<UploadedImage>) => update((prev) => prev.map((f) => (f.id === id ? { ...f, ...data } : f))),
    [update],
  );

  const start = useCallback(
    (item: UploadedImage) => {
      if (!item.file) return;
      if (upload) {
        upload(item.file, (p) => patch(item.id, { progress: Math.min(100, Math.max(0, p)) }))
          .then(() => patch(item.id, { progress: 100, status: "done" }))
          .catch(() => patch(item.id, { status: "error", error: "Upload failed" }));
        return;
      }
      const began = performance.now();
      const tick = () => {
        const t = Math.min(1, (performance.now() - began) / simulatedDuration);
        const eased = 1 - Math.pow(1 - t, 2);
        patch(item.id, { progress: Math.round(eased * 100), status: t >= 1 ? "done" : "uploading" });
        if (t >= 1) {
          window.clearInterval(timers.current.get(item.id));
          timers.current.delete(item.id);
        }
      };
      timers.current.set(item.id, window.setInterval(tick, 80));
    },
    [patch, simulatedDuration, upload],
  );

  const addFiles = useCallback(
    (list: FileList | File[]) => {
      const incoming = Array.from(list);
      const accepted: UploadedImage[] = [];
      const problems: string[] = [];
      for (const file of incoming) {
        if (!matchesAccept(file, accept)) {
          problems.push(`${file.name} is not a supported type`);
          continue;
        }
        if (file.size > maxSize) {
          problems.push(`${file.name} is over ${formatBytes(maxSize)}`);
          continue;
        }
        const previewUrl = URL.createObjectURL(file);
        urls.current.add(previewUrl);
        counter += 1;
        accepted.push({
          id: `img-${counter}`,
          file,
          name: file.name,
          size: file.size,
          previewUrl,
          progress: 0,
          status: "uploading",
        });
      }
      const room = Math.max(0, maxFiles - files.length);
      if (accepted.length > room) problems.push(`Only ${maxFiles} images allowed`);
      const kept = accepted.slice(0, room);
      for (const extra of accepted.slice(room)) {
        URL.revokeObjectURL(extra.previewUrl);
        urls.current.delete(extra.previewUrl);
      }
      update((prev) => [...prev, ...kept]);
      kept.forEach(start);
      setRejected(problems.length ? problems.join(" · ") : null);
    },
    [accept, files.length, maxFiles, maxSize, start, update],
  );

  const removeFile = useCallback(
    (id: string) => {
      window.clearInterval(timers.current.get(id));
      timers.current.delete(id);
      const target = files.find((f) => f.id === id);
      if (target && urls.current.has(target.previewUrl)) {
        URL.revokeObjectURL(target.previewUrl);
        urls.current.delete(target.previewUrl);
      }
      update((prev) => prev.filter((f) => f.id !== id));
    },
    [files, update],
  );

  const retry = useCallback(
    (id: string) => {
      const found = files.find((f) => f.id === id);
      if (!found) return;
      const item: UploadedImage = { ...found, progress: 0, status: "uploading", error: undefined };
      update((prev) => prev.map((f) => (f.id === id ? item : f)));
      start(item);
    },
    [files, start, update],
  );

  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearInterval(t));
    timers.current.clear();
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current.clear();
    update(() => []);
    setRejected(null);
  }, [update]);

  useEffect(() => {
    const t = timers.current;
    const u = urls.current;
    return () => {
      t.forEach((id) => window.clearInterval(id));
      u.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  return { files, rejected, addFiles, removeFile, retry, clear };
}

export interface DropzoneImageUploaderProps extends UseImageUploadOptions {
  title?: string;
  hint?: string;
  className?: string;
}

export default function DropzoneImageUploader({
  title = "Upload product photos",
  hint,
  className,
  accept = "image/*",
  maxSize = 5 * 1024 * 1024,
  maxFiles = 6,
  ...options
}: DropzoneImageUploaderProps) {
  const { files, rejected, addFiles, removeFile, retry, clear } = useImageUpload({ accept, maxSize, maxFiles, ...options });
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const inputId = useId();
  const hintId = useId();
  const done = files.filter((f) => f.status === "done").length;

  const browse = () => inputRef.current?.click();

  return (
    <section className={cn("w-full max-w-xl rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-6", className)}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold tracking-tight">{title}</h3>
          <p id={hintId} className="mt-1 text-sm text-muted-foreground">
            {hint ?? `PNG, JPG or WEBP up to ${formatBytes(maxSize)}. Max ${maxFiles} images.`}
          </p>
        </div>
        {files.length > 0 && (
          <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground tabular-nums">
            {done}/{files.length} ready
          </span>
        )}
      </div>

      <label
        htmlFor={inputId}
        onDragEnter={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            browse();
          }
        }}
        tabIndex={0}
        role="button"
        aria-describedby={hintId}
        className={cn(
          "group relative flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border-2 border-dashed border-border bg-background/60 px-6 py-10 text-center transition-colors outline-none",
          "hover:border-foreground/30 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          dragging && "border-primary bg-muted",
        )}
      >
        <motion.span
          animate={reduce ? undefined : { y: dragging ? -4 : 0, scale: dragging ? 1.08 : 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 20 }}
          className="flex size-12 items-center justify-center rounded-full border border-border bg-card shadow-sm"
          aria-hidden
        >
          {dragging ? <ImagePlus className="size-5" /> : <UploadCloud className="size-5 text-muted-foreground group-hover:text-foreground" />}
        </motion.span>
        <span className="text-sm font-medium">
          {dragging ? "Drop to upload" : (
            <>
              Drag images here or <span className="underline underline-offset-4">browse files</span>
            </>
          )}
        </span>
        <span className="text-xs text-muted-foreground">Uploads start automatically</span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      <AnimatePresence>
        {rejected && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 flex items-start gap-2 overflow-hidden text-xs text-destructive"
          >
            <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
            {rejected}
          </motion.p>
        )}
      </AnimatePresence>

      {files.length > 0 && (
        <>
          <ul className="mt-4 space-y-2" aria-label="Selected images">
            <AnimatePresence initial={false}>
              {files.map((f) => (
                <motion.li
                  key={f.id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: -16 }}
                  className="flex items-center gap-3 rounded-xl border border-border bg-background p-2.5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.previewUrl} alt={f.name} width={48} height={48} className="size-12 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium">{f.name}</p>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {f.status === "uploading" ? `${f.progress}%` : formatBytes(f.size)}
                      </span>
                    </div>
                    <div
                      className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
                      role="progressbar"
                      aria-label={`Upload progress for ${f.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={f.progress}
                    >
                      <div
                        className={cn(
                          "h-full rounded-full transition-[width] duration-200",
                          f.status === "error" ? "bg-destructive" : f.status === "done" ? "bg-emerald-500" : "bg-primary",
                        )}
                        style={{ width: `${f.progress}%` }}
                      />
                    </div>
                  </div>
                  {f.status === "done" && <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-label="Uploaded" />}
                  {f.status === "error" && (
                    <button
                      type="button"
                      onClick={() => retry(f.id)}
                      aria-label={`Retry ${f.name}`}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <RotateCcw className="size-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFile(f.id)}
                    aria-label={`Remove ${f.name}`}
                    className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={clear}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Clear all
            </button>
          </div>
        </>
      )}
    </section>
  );
}
