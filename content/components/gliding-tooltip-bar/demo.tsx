"use client";

import { Circle, Eraser, Hand, MousePointer2, PenTool, Redo2, Square, Type, Undo2 } from "lucide-react";
import GlidingTooltipBar from "@/components/ui/gliding-tooltip-bar";

const tools = [
  { id: "move", label: "Move", icon: <MousePointer2 />, keys: ["V"] },
  { id: "hand", label: "Pan the canvas", icon: <Hand />, keys: ["Space"] },
  { id: "pen", label: "Pen", icon: <PenTool />, keys: ["P"], divider: true },
  { id: "square", label: "Rectangle", icon: <Square />, keys: ["R"] },
  { id: "circle", label: "Ellipse", icon: <Circle />, keys: ["O"] },
  { id: "text", label: "Text", icon: <Type />, keys: ["T"] },
  { id: "eraser", label: "Rub out strokes", icon: <Eraser />, keys: ["E"] },
];

export default function Demo() {
  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-3 p-4 py-20">
      <GlidingTooltipBar label="Drawing tools" tools={tools} defaultValue="pen" />
      <GlidingTooltipBar
        label="History"
        tools={[
          { id: "undo", label: "Undo", icon: <Undo2 />, keys: ["Ctrl", "Z"] },
          { id: "redo", label: "Redo", icon: <Redo2 />, keys: ["Ctrl", "Y"] },
        ]}
        value=""
      />
    </div>
  );
}
