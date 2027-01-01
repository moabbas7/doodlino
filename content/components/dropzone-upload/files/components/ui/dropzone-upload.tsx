"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleCheck, CloudUpload, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Entry {
  id: string;
  file: File;
  progress: number;
}

function formatSize(b: number) {
  return b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`;
}

/**
 * Drag-and-drop file picker. `upload` receives each file and a progress callback (0–100);
 * without it, progress is simulated so the UI can be previewed.
 */
export function DropzoneUpload({
  accept,
  maxSizeMb = 10,
  upload,
  className,
}: {
  accept?: string;
  maxSizeMb?: number;
  upload?: (file: File, onProgress: (pct: number) => void) => Promise<void>;
  className?: string;
}) {
  const [items, setItems] = useState<Entry[]>([]);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  const counter = useRef(0);
  const id = useId();

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearInterval(t));
  }, []);

  function setProgress(entryId: string, p: number) {
    setItems((list) => list.map((x) => (x.id === entryId ? { ...x, progress: p } : x)));
  }

  function add(files: FileList | null) {
    if (!files) return;
    setError(null);
    for (const file of Array.from(files)) {
      if (file.size > maxSizeMb * 1048576) {
        setError(`${file.name} is larger than ${maxSizeMb} MB.`);
        continue;
      }
      const entry = { id: `${file.name}-${counter.current++}`, file, progress: 0 };
      setItems((list) => [...list, entry]);
      if (upload) {
        upload(file, (p) => setProgress(entry.id, p))
          .then(() => setProgress(entry.id, 100))
          .catch(() => setError(`${file.name} could not be uploaded.`));
      } else {
        let p = 0;
        const t = window.setInterval(() => {
          p = Math.min(100, p + 8 + Math.random() * 18);
          setProgress(entry.id, p);
          if (p >= 100) window.clearInterval(t);
        }, 180);
        timers.current.push(t);
      }
    }
  }

  return (
    <div className={cn("w-full max-w-md", className)}>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/20",
          drag ? "scale-[1.02] border-foreground bg-muted" : "hover:border-foreground/40 hover:bg-muted/50",
        )}
      >
        <span className={cn("flex size-12 items-center justify-center rounded-full bg-muted transition-transform", drag && "-translate-y-1")}>
          <CloudUpload className="size-6 text-muted-foreground" />
        </span>
        <span className="text-sm font-medium">{drag ? "Drop to upload" : "Drag files here or click to browse"}</span>
        <span className="text-xs text-muted-foreground">Up to {maxSizeMb} MB each</span>
        <input
          id={id}
          type="file"
          multiple
          accept={accept}
          className="sr-only"
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-500">
          {error}
        </p>
      )}
      <ul className="mt-3 space-y-2">
        {items.map((x) => {
          const done = x.progress >= 100;
          return (
            <li key={x.id} className="flex animate-in fade-in slide-in-from-top-1 items-center gap-3 rounded-xl border bg-card p-3">
              <FileText className="size-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{x.file.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {done ? formatSize(x.file.size) : `${Math.round(x.progress)}%`}
                  </span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn("h-full rounded-full transition-[width] duration-200", done ? "bg-emerald-500" : "bg-foreground")}
                    style={{ width: `${x.progress}%` }}
                  />
                </div>
              </div>
              {done ? <CircleCheck className="size-5 text-emerald-500" aria-label="Uploaded" /> : <span className="size-5" />}
              <button
                type="button"
                aria-label={`Remove ${x.file.name}`}
                onClick={() => setItems((l) => l.filter((y) => y.id !== x.id))}
                className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default DropzoneUpload;
