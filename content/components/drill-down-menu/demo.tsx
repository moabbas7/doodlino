"use client";

import { useState } from "react";
import { Bell, Building2, ChevronsUpDown, Keyboard, LogOut, Palette, UserRound } from "lucide-react";
import DrillDownMenu, { type DrillItem } from "@/components/ui/drill-down-menu";

const pick = (all: string[], now: string, set: (v: string) => void): DrillItem[] => all.map((label) => ({ label, checked: label === now, onSelect: () => set(label) }));

export default function Demo() {
  const [look, setLook] = useState("Match system");
  const [rows, setRows] = useState("Comfortable");
  const [team, setTeam] = useState("Tidewater Studio");
  const [mail, setMail] = useState("Once a day");

  const items: DrillItem[] = [
    { label: "Your profile", icon: UserRound },
    {
      label: "Appearance",
      icon: Palette,
      hint: look,
      children: [...pick(["Light", "Dark", "Match system"], look, setLook), { label: "Row height", hint: rows, children: pick(["Comfortable", "Compact"], rows, setRows) }],
    },
    { label: "Email me", icon: Bell, hint: mail, children: pick(["Right away", "Once a day", "Once a week", "Never"], mail, setMail) },
    { label: "Switch workspace", icon: Building2, children: pick(["Tidewater Studio", "Saltmarsh Books", "Personal"], team, setTeam) },
    { label: "Shortcuts", icon: Keyboard, hint: "?" },
    { label: "Sign out", icon: LogOut, danger: true },
  ];

  return (
    <div className="flex min-h-[480px] w-full items-start justify-center p-8">
      <DrillDownMenu
        label="Account"
        items={items}
        trigger={
          <span className="flex w-72 items-center gap-3 rounded-xl border bg-background p-2.5 text-left hover:bg-accent">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://i.pravatar.cc/80?img=45" alt="" className="size-9 rounded-full" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">Rosa Lindqvist</span>
              <span className="block truncate text-xs text-muted-foreground">{team}</span>
            </span>
            <ChevronsUpDown className="size-4 text-muted-foreground" />
          </span>
        }
      />
    </div>
  );
}
