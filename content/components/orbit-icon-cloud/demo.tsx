"use client";

import { Box, Cloud, Code2, Cpu, Database, FolderGit2, GitBranch, Globe, Layers, Lock, Mail, MessageSquare, MessagesSquare, Palette, PenTool, Server, Terminal, Zap } from "lucide-react";
import OrbitIconCloud from "@/components/ui/orbit-icon-cloud";

const ICONS = [
  { label: "Source control", icon: GitBranch, color: "#f97316" },
  { label: "Repositories", icon: FolderGit2, color: "#a855f7" },
  { label: "Design files", icon: PenTool, color: "#ec4899" },
  { label: "Team chat", icon: MessagesSquare, color: "#22c55e" },
  { label: "Database", icon: Database, color: "#0ea5e9" },
  { label: "Cloud", icon: Cloud, color: "#38bdf8" },
  { label: "Terminal", icon: Terminal, color: "#10b981" },
  { label: "Code", icon: Code2, color: "#6366f1" },
  { label: "Servers", icon: Server, color: "#64748b" },
  { label: "Edge", icon: Zap, color: "#eab308" },
  { label: "Web", icon: Globe, color: "#14b8a6" },
  { label: "Security", icon: Lock, color: "#ef4444" },
  { label: "Email", icon: Mail, color: "#f43f5e" },
  { label: "Support", icon: MessageSquare, color: "#8b5cf6" },
  { label: "Packages", icon: Box, color: "#d97706" },
  { label: "Layers", icon: Layers, color: "#0891b2" },
  { label: "Compute", icon: Cpu, color: "#4f46e5" },
  { label: "Themes", icon: Palette, color: "#db2777" },
];

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-2 p-6">
      <OrbitIconCloud icons={ICONS} size={380} />
      <p className="text-sm text-muted-foreground">Drag to spin. Hover an icon for its colour.</p>
    </div>
  );
}
