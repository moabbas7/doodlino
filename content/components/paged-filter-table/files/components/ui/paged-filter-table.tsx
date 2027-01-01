"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useId, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TableColumn<T> {
  key: keyof T & string;
  header: string;
  sortable?: boolean;
  align?: "left" | "right" | "center";
  /** Custom cell renderer. */
  render?: (row: T) => ReactNode;
  /** Hide this column below the sm breakpoint. */
  hideOnMobile?: boolean;
}

export interface PagedFilterTableProps<T extends Record<string, unknown>> {
  data?: T[];
  columns?: TableColumn<T>[];
  caption?: string;
  pageSize?: number;
  searchPlaceholder?: string;
  /** Column keys searched by the filter box. Defaults to every column. */
  searchKeys?: (keyof T & string)[];
  getRowId?: (row: T, index: number) => string;
  className?: string;
}

type Invoice = {
  id: string;
  customer: string;
  email: string;
  status: "Paid" | "Pending" | "Overdue" | "Refunded";
  method: string;
  amount: number;
  date: string;
};

const STATUS_STYLE: Record<Invoice["status"], string> = {
  Paid: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  Pending: "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
  Overdue: "bg-red-500/10 text-red-700 ring-red-500/20 dark:text-red-400",
  Refunded: "bg-muted text-muted-foreground ring-border",
};

const DEFAULT_DATA: Invoice[] = [
  { id: "INV-1042", customer: "Harbor & Pine", email: "billing@harborpine.co", status: "Paid", method: "Visa 4242", amount: 1250, date: "2026-11-02" },
  { id: "INV-1043", customer: "Lumen Labs", email: "ops@lumenlabs.io", status: "Pending", method: "Bank transfer", amount: 3890.5, date: "2026-11-04" },
  { id: "INV-1044", customer: "Ostara Foods", email: "finance@ostara.com", status: "Overdue", method: "Mastercard 8812", amount: 642, date: "2026-10-21" },
  { id: "INV-1045", customer: "Kettle Studio", email: "hello@kettle.studio", status: "Paid", method: "Visa 1881", amount: 299, date: "2026-11-07" },
  { id: "INV-1046", customer: "Northwind Rail", email: "ap@northwindrail.com", status: "Refunded", method: "Amex 3005", amount: 1800, date: "2026-10-30" },
  { id: "INV-1047", customer: "Bluefin Analytics", email: "pay@bluefin.ai", status: "Paid", method: "Bank transfer", amount: 7420, date: "2026-11-09" },
  { id: "INV-1048", customer: "Copperleaf Dental", email: "office@copperleaf.dental", status: "Pending", method: "Visa 7310", amount: 515.75, date: "2026-11-10" },
  { id: "INV-1049", customer: "Tidewater Surf Co.", email: "shop@tidewater.surf", status: "Paid", method: "Mastercard 2201", amount: 189, date: "2026-11-11" },
  { id: "INV-1050", customer: "Atlas Robotics", email: "finance@atlasrobotics.dev", status: "Overdue", method: "Bank transfer", amount: 12800, date: "2026-10-15" },
  { id: "INV-1051", customer: "Fern & Fable Books", email: "orders@fernfable.com", status: "Paid", method: "Visa 5555", amount: 76.4, date: "2026-11-12" },
  { id: "INV-1052", customer: "Quarry Coffee", email: "hi@quarry.coffee", status: "Pending", method: "Amex 0005", amount: 940, date: "2026-11-13" },
  { id: "INV-1053", customer: "Solstice Yoga", email: "admin@solstice.yoga", status: "Paid", method: "Visa 9012", amount: 360, date: "2026-11-14" },
];

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

const DEFAULT_COLUMNS: TableColumn<Invoice>[] = [
  { key: "id", header: "Invoice", sortable: true, render: (r) => <span className="font-mono text-xs font-medium">{r.id}</span> },
  {
    key: "customer",
    header: "Customer",
    sortable: true,
    render: (r) => (
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{r.customer}</p>
        <p className="truncate text-xs text-muted-foreground">{r.email}</p>
      </div>
    ),
  },
  {
    key: "status",
    header: "Status",
    sortable: true,
    render: (r) => (
      <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", STATUS_STYLE[r.status])}>
        {r.status}
      </span>
    ),
  },
  { key: "method", header: "Method", hideOnMobile: true },
  { key: "date", header: "Date", sortable: true, hideOnMobile: true },
  { key: "amount", header: "Amount", sortable: true, align: "right", render: (r) => <span className="tabular-nums font-medium">{money(r.amount)}</span> },
];

type Sort = { key: string; dir: "asc" | "desc" } | null;

function compare(a: unknown, b: unknown) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a ?? "").localeCompare(String(b ?? ""), undefined, { numeric: true, sensitivity: "base" });
}

/** A data table with a search filter, click-to-sort headers and pagination. Wide tables scroll inside their frame. */
export default function PagedFilterTable<T extends Record<string, unknown> = Invoice>({
  data,
  columns,
  caption = "Recent invoices",
  pageSize = 5,
  searchPlaceholder = "Search invoices...",
  searchKeys,
  getRowId,
  className,
}: PagedFilterTableProps<T>) {
  const rows = (data ?? DEFAULT_DATA) as T[];
  const cols = (columns ?? DEFAULT_COLUMNS) as TableColumn<T>[];
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>(null);
  const [page, setPage] = useState(0);
  const searchId = useId();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const keys = searchKeys ?? cols.map((c) => c.key);
    let out = q ? rows.filter((r) => keys.some((k) => String(r[k] ?? "").toLowerCase().includes(q))) : rows;
    if (sort) {
      out = [...out].sort((a, b) => compare(a[sort.key], b[sort.key]) * (sort.dir === "asc" ? 1 : -1));
    }
    return out;
  }, [rows, cols, query, sort, searchKeys]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * pageSize, current * pageSize + pageSize);
  const from = filtered.length ? current * pageSize + 1 : 0;
  const to = current * pageSize + visible.length;

  const cycleSort = (key: string) => {
    setSort((s) => (s?.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null));
    setPage(0);
  };

  const alignCls = (a?: "left" | "right" | "center") => (a === "right" ? "text-right" : a === "center" ? "text-center" : "text-left");

  return (
    <div className={cn("w-full overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm", className)}>
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold">{caption}</h3>
          <p className="text-xs text-muted-foreground">
            {filtered.length} of {rows.length} records
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <label htmlFor={searchId} className="sr-only">
            {searchPlaceholder}
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder={searchPlaceholder}
            className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {cols.map((c) => {
                const active = sort?.key === c.key;
                const SortIcon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : c.sortable ? "none" : undefined}
                    className={cn(
                      "h-10 px-4 text-xs font-medium whitespace-nowrap text-muted-foreground",
                      alignCls(c.align),
                      c.hideOnMobile && "hidden sm:table-cell",
                    )}
                  >
                    {c.sortable ? (
                      <button
                        type="button"
                        onClick={() => cycleSort(c.key)}
                        className={cn(
                          "-mx-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                          active && "text-foreground",
                          c.align === "right" && "flex-row-reverse",
                        )}
                      >
                        {c.header}
                        <SortIcon className={cn("size-3.5", !active && "opacity-50")} aria-hidden />
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={cols.length} className="px-4 py-12 text-center text-sm text-muted-foreground">
                  No results for &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : (
              visible.map((r, i) => (
                <tr
                  key={getRowId ? getRowId(r, i) : String(r.id ?? current * pageSize + i)}
                  className="border-b border-border transition-colors last:border-0 hover:bg-muted/40"
                >
                  {cols.map((c) => (
                    <td
                      key={c.key}
                      className={cn("px-4 py-3 align-middle", alignCls(c.align), c.hideOnMobile && "hidden sm:table-cell", !c.render && "text-muted-foreground")}
                    >
                      {c.render ? c.render(r) : String(r[c.key] ?? "")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <nav aria-label="Table pagination" className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
        <p className="text-xs text-muted-foreground" aria-live="polite">
          Showing <span className="font-medium text-foreground tabular-nums">{from}</span>-
          <span className="font-medium text-foreground tabular-nums">{to}</span> of{" "}
          <span className="font-medium text-foreground tabular-nums">{filtered.length}</span>
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPage(current - 1)}
            disabled={current === 0}
            aria-label="Previous page"
            className="grid size-8 place-items-center rounded-md border border-border bg-background outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
          {Array.from({ length: pages }, (_, p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              aria-label={`Page ${p + 1}`}
              aria-current={p === current ? "page" : undefined}
              className={cn(
                "hidden size-8 rounded-md text-xs font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring sm:block",
                p === current ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {p + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage(current + 1)}
            disabled={current >= pages - 1}
            aria-label="Next page"
            className="grid size-8 place-items-center rounded-md border border-border bg-background outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </nav>
    </div>
  );
}
