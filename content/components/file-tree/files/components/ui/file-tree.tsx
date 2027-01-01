"use client";

import { useState } from "react";
import { ChevronRight, File, FileCode2, FileJson, FileText, Folder, FolderOpen, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TreeNode {
  name: string;
  children?: TreeNode[];
}

function NodeIcon({ name, dir, open, className }: { name: string; dir: boolean; open: boolean; className?: string }) {
  if (dir) return open ? <FolderOpen className={className} /> : <Folder className={className} />;
  if (/\.(tsx?|jsx?|css)$/.test(name)) return <FileCode2 className={className} />;
  if (/\.json$/.test(name)) return <FileJson className={className} />;
  if (/\.(md|txt)$/.test(name)) return <FileText className={className} />;
  if (/\.(png|jpe?g|svg|webp)$/.test(name)) return <ImageIcon className={className} />;
  return <File className={className} />;
}

function Node({
  node,
  path,
  depth,
  open,
  toggle,
  selected,
  onSelect,
}: {
  node: TreeNode;
  path: string;
  depth: number;
  open: Set<string>;
  toggle: (p: string) => void;
  selected: string | null;
  onSelect: (p: string) => void;
}) {
  const isDir = !!node.children;
  const isOpen = open.has(path);
  return (
    <li role="treeitem" aria-expanded={isDir ? isOpen : undefined} aria-selected={selected === path}>
      <button
        type="button"
        onClick={() => (isDir ? toggle(path) : onSelect(path))}
        className={cn(
          "flex h-8 w-full items-center gap-1.5 rounded-lg pr-2 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
          selected === path ? "bg-foreground text-background" : "hover:bg-muted",
        )}
        style={{ paddingLeft: 8 + depth * 16 }}
      >
        {isDir ? (
          <ChevronRight className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform duration-200", isOpen && "rotate-90")} />
        ) : (
          <span className="w-3.5 shrink-0" />
        )}
        <NodeIcon
          name={node.name}
          dir={isDir}
          open={isOpen}
          className={cn("size-4 shrink-0", isDir ? "text-sky-500" : selected === path ? "" : "text-muted-foreground")}
        />
        <span className="truncate">{node.name}</span>
      </button>
      {isDir && (
        <div className={cn("grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <ul role="group" className="overflow-hidden">
            {node.children!.map((c) => (
              <Node key={c.name} node={c} path={`${path}/${c.name}`} depth={depth + 1} open={open} toggle={toggle} selected={selected} onSelect={onSelect} />
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

export function FileTree({
  data,
  defaultOpen = [],
  onSelect,
  className,
}: {
  data: TreeNode[];
  /** Folder paths open at start, like "src" or "src/components". */
  defaultOpen?: string[];
  onSelect?: (path: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(() => new Set(defaultOpen));
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <ul role="tree" aria-label="Files" className={cn("w-full max-w-xs rounded-2xl border bg-card p-2", className)}>
      {data.map((n) => (
        <Node
          key={n.name}
          node={n}
          path={n.name}
          depth={0}
          open={open}
          toggle={(p) =>
            setOpen((s) => {
              const next = new Set(s);
              if (next.has(p)) next.delete(p);
              else next.add(p);
              return next;
            })
          }
          selected={selected}
          onSelect={(p) => {
            setSelected(p);
            onSelect?.(p);
          }}
        />
      ))}
    </ul>
  );
}

export default FileTree;
