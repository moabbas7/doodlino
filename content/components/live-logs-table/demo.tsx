"use client";

import LiveLogsTable, { type LogEntry } from "@/components/ui/live-logs-table";

const base = Date.UTC(2026, 11, 21, 9, 41, 0);
const rows: [string, LogEntry["level"], string, string, number?, number?, Record<string, string | number>?][] = [
  ["0", "info", "api", "GET /v1/projects 200", 200, 42, { region: "fra1", user: "u_8f21", trace: "a91c-77de" }],
  ["3", "info", "web", "Rendered /dashboard", 200, 118],
  ["5", "warn", "api", "Slow query on projects.list (812 ms)", 200, 812, { table: "projects", rows: 18420 }],
  ["9", "error", "billing", "Stripe webhook signature check failed", 400, 7, { event: "invoice.paid", attempt: 2 }],
  ["12", "debug", "worker", "Picked job email.digest#4412 from queue", undefined, undefined, { queue: "emails", depth: 31 }],
  ["14", "info", "api", "POST /v1/tasks 201", 201, 64],
  ["18", "error", "api", "Unhandled TypeError: cannot read 'owner' of undefined", 500, 23, { route: "/v1/projects/:id", trace: "c3e0-12ab" }],
  ["21", "info", "auth", "User signed in with Google", 200, 210],
  ["25", "warn", "worker", "Retrying job image.resize#981 (2 of 5)", undefined, 1450],
  ["29", "info", "web", "Rendered /settings/billing", 200, 96],
  ["33", "debug", "auth", "Refreshed session token", 200, 11],
  ["37", "info", "api", "GET /v1/search?q=launch 200", 200, 38],
];
const LOGS: LogEntry[] = rows.map(([s, level, service, message, status, durationMs, meta], i) => ({ id: `l${i}`, time: new Date(base + Number(s) * 1000).toISOString(), level, service, message, status, durationMs, meta }));

export default function Demo() {
  return (
    <div className="w-full max-w-5xl p-4">
      <LiveLogsTable logs={LOGS} title="Production logs" />
    </div>
  );
}
