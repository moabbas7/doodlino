"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy, FileCode2, ListOrdered, WrapText } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export type CodeLanguage = "tsx" | "ts" | "js" | "jsx" | "bash" | "css" | "json";

export interface CodeFile {
  filename: string;
  language: CodeLanguage;
  code: string;
}

export interface TokenizedCodePanelProps {
  /** One or more files. Several files show as tabs. */
  files?: CodeFile[];
  /** Show the line-number gutter. */
  showLineNumbers?: boolean;
  /** 1-based line numbers to highlight in the first file. */
  highlightLines?: number[];
  /** Start with soft-wrapping on. */
  wrap?: boolean;
  /** Max height of the scroll area in px. */
  maxHeight?: number;
  onCopy?: (code: string, file: CodeFile) => void;
  className?: string;
}

const DEFAULT_FILES: CodeFile[] = [
  {
    filename: "use-debounce.ts",
    language: "ts",
    code: `import { useEffect, useState } from "react";

// Returns a value that only updates after \`delay\` ms of quiet.
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}`,
  },
];

type TokenType = "comment" | "string" | "keyword" | "number" | "fn" | "type" | "tag" | "attr" | "prop" | "punct" | "plain" | "var";

const KEYWORDS: Record<string, string[]> = {
  js: [
    "import", "from", "export", "default", "const", "let", "var", "function", "return", "if", "else", "for", "while",
    "async", "await", "new", "class", "extends", "type", "interface", "as", "typeof", "in", "of", "true", "false",
    "null", "undefined", "try", "catch", "throw", "switch", "case", "break", "this", "void", "keyof", "readonly",
  ],
  bash: ["npm", "pnpm", "yarn", "npx", "cd", "export", "echo", "git", "if", "then", "fi", "sudo", "curl", "install", "run"],
  css: ["@media", "@layer", "@import", "@theme", "!important"],
  json: ["true", "false", "null"],
};

const TOKEN_CLASS: Record<TokenType, string> = {
  comment: "text-muted-foreground italic",
  string: "text-emerald-700 dark:text-emerald-400",
  keyword: "text-violet-700 dark:text-violet-400",
  number: "text-orange-700 dark:text-orange-400",
  fn: "text-sky-700 dark:text-sky-400",
  type: "text-amber-700 dark:text-amber-300",
  tag: "text-rose-700 dark:text-rose-400",
  attr: "text-amber-700 dark:text-amber-300",
  prop: "text-sky-700 dark:text-sky-300",
  punct: "text-muted-foreground",
  var: "text-rose-700 dark:text-rose-400",
  plain: "text-foreground",
};

interface Token {
  t: TokenType;
  v: string;
}

function family(lang: CodeLanguage) {
  if (lang === "bash" || lang === "css" || lang === "json") return lang;
  return "js";
}

/** Small line-based tokenizer: good enough for readable highlighting without a parser. */
function tokenizeLine(line: string, lang: CodeLanguage): Token[] {
  const fam = family(lang);
  const words = new Set(KEYWORDS[fam]);
  const rules: [TokenType, RegExp][] =
    fam === "bash"
      ? [
          ["comment", /^#.*/],
          ["string", /^("(?:\\.|[^"])*"|'[^']*')/],
          ["var", /^\$\{?[A-Za-z_][\w]*\}?/],
          ["attr", /^--?[\w-]+/],
          ["number", /^\d+(\.\d+)?/],
          ["plain", /^[\w./@:-]+/],
          ["punct", /^[|&;><=()]+/],
        ]
      : fam === "css"
        ? [
            ["comment", /^\/\*.*?(\*\/|$)/],
            ["string", /^("[^"]*"|'[^']*')/],
            ["keyword", /^@[\w-]+/],
            ["prop", /^[\w-]+(?=\s*:)/],
            ["number", /^-?\d*\.?\d+(px|rem|em|%|ms|s|vh|vw|deg)?/],
            ["type", /^[.#][\w-]+/],
            ["fn", /^[\w-]+(?=\()/],
            ["plain", /^[\w-]+/],
            ["punct", /^[{}:;(),>+~*]/],
          ]
        : fam === "json"
          ? [
              ["prop", /^"(?:\\.|[^"])*"(?=\s*:)/],
              ["string", /^"(?:\\.|[^"])*"/],
              ["number", /^-?\d+(\.\d+)?/],
              ["plain", /^\w+/],
              ["punct", /^[{}[\]:,]/],
            ]
          : [
              ["comment", /^\/\/.*/],
              ["comment", /^\/\*.*?(\*\/|$)/],
              ["string", /^("(?:\\.|[^"])*"|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`)/],
              ["tag", /^<\/?[A-Za-z][\w.]*/],
              ["number", /^\d+(\.\d+)?/],
              ["fn", /^[A-Za-z_$][\w$]*(?=\s*(<[^>]*>)?\()/],
              ["type", /^[A-Z][\w$]*/],
              ["plain", /^[A-Za-z_$][\w$]*/],
              ["punct", /^(=>|[{}()[\];,.<>/=+\-*!?:&|]+)/],
            ];

  const out: Token[] = [];
  let rest = line;
  let prevTag = false;
  while (rest.length) {
    const ws = /^\s+/.exec(rest);
    if (ws) {
      out.push({ t: "plain", v: ws[0] });
      rest = rest.slice(ws[0].length);
      continue;
    }
    let matched = false;
    for (const [t, re] of rules) {
      const m = re.exec(rest);
      if (!m) continue;
      let type = t;
      if (t === "plain" && words.has(m[0])) type = "keyword";
      if (t === "plain" && fam === "js" && prevTag && /^\s*=/.test(rest.slice(m[0].length))) type = "attr";
      if (t === "plain" && fam === "bash" && words.has(m[0])) type = "keyword";
      if (t === "tag") prevTag = true;
      if (t === "punct" && m[0].includes(">")) prevTag = false;
      out.push({ t: type, v: m[0] });
      rest = rest.slice(m[0].length);
      matched = true;
      break;
    }
    if (!matched) {
      out.push({ t: "plain", v: rest[0] });
      rest = rest.slice(1);
    }
  }
  return out;
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

const LANG_LABEL: Record<CodeLanguage, string> = {
  tsx: "TSX",
  ts: "TypeScript",
  js: "JavaScript",
  jsx: "JSX",
  bash: "Shell",
  css: "CSS",
  json: "JSON",
};

/** A code panel with a built-in highlighter, file tabs, line numbers, soft wrap and copy feedback. */
export default function TokenizedCodePanel({
  files = DEFAULT_FILES,
  showLineNumbers = true,
  highlightLines = [],
  wrap = false,
  maxHeight = 420,
  onCopy,
  className,
}: TokenizedCodePanelProps) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const [lines, setLines] = useState(showLineNumbers);
  const [soft, setSoft] = useState(wrap);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();
  const base = useId();

  const file = files[Math.min(active, files.length - 1)] ?? DEFAULT_FILES[0];
  const tokenized = useMemo(() => file.code.split("\n").map((l) => tokenizeLine(l, file.language)), [file]);
  const marked = useMemo(() => new Set(active === 0 ? highlightLines : []), [active, highlightLines]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    const ok = await writeClipboard(file.code);
    if (!ok) return;
    onCopy?.(file.code, file);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % files.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + files.length) % files.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = files.length - 1;
    else return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const iconBtn =
    "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

  return (
    <figure className={cn("w-full overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm", className)}>
      <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-2 py-1.5">
        <div role="tablist" aria-label="Files" className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {files.map((f, i) => {
            const selected = i === active;
            return (
              <button
                key={f.filename}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`${base}-tab-${i}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`${base}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cn(
                  "relative inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  selected ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId={`${base}-pill`}
                    className="absolute inset-0 rounded-md border border-border bg-background shadow-sm"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }}
                  />
                )}
                <FileCode2 className="relative size-3.5" aria-hidden />
                <span className="relative">{f.filename}</span>
              </button>
            );
          })}
        </div>
        <span className="hidden rounded-md border border-border px-2 py-0.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase sm:inline">
          {LANG_LABEL[file.language]}
        </span>
        <button type="button" className={cn(iconBtn, lines && "text-foreground")} aria-pressed={lines} aria-label="Toggle line numbers" onClick={() => setLines((v) => !v)}>
          <ListOrdered className="size-4" aria-hidden />
        </button>
        <button type="button" className={cn(iconBtn, soft && "text-foreground")} aria-pressed={soft} aria-label="Toggle line wrap" onClick={() => setSoft((v) => !v)}>
          <WrapText className="size-4" aria-hidden />
        </button>
        <button type="button" className={iconBtn} aria-label={copied ? "Copied" : "Copy code"} onClick={copy}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "ok" : "copy"}
              initial={reduce ? false : { scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={reduce ? undefined : { scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="inline-flex"
            >
              {copied ? <Check className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            </motion.span>
          </AnimatePresence>
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? "Code copied to clipboard" : ""}
        </span>
      </div>

      <div
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={`${base}-tab-${active}`}
        tabIndex={0}
        className="overflow-auto focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
        style={{ maxHeight }}
      >
        <pre className={cn("py-3 font-mono text-[13px] leading-6", soft ? "whitespace-pre-wrap break-words" : "w-max min-w-full whitespace-pre")}>
          <code>
            {tokenized.map((toks, i) => (
              <span
                key={i}
                className={cn(
                  "flex border-l-2 border-transparent pr-4",
                  marked.has(i + 1) && "border-primary bg-primary/[0.07]",
                )}
              >
                {lines && (
                  <span aria-hidden className="inline-block w-10 shrink-0 pr-4 text-right text-muted-foreground/60 tabular-nums select-none">
                    {i + 1}
                  </span>
                )}
                <span className={cn("min-w-0 flex-1", !lines && "pl-4")}>
                  {toks.length ? toks.map((tk, j) => <span key={j} className={TOKEN_CLASS[tk.t]}>{tk.v}</span>) : " "}
                </span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    </figure>
  );
}
