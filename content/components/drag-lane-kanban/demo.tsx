"use client";

import DragLaneKanban from "@/components/ui/drag-lane-kanban";

export default function Demo() {
  return (
    <div className="w-full max-w-5xl p-4">
      <DragLaneKanban
        columns={[
          { id: "todo", title: "To do", cards: [
            { id: "c1", title: "Write launch email", tag: "Marketing", assignee: "Maya Lindqvist" },
            { id: "c2", title: "Fix the avatar upload on Safari", tag: "Bug", assignee: "Daniel Okafor" },
            { id: "c3", title: "Pricing page copy review", tag: "Content" },
          ] },
          { id: "doing", title: "In progress", cards: [
            { id: "c4", title: "Onboarding checklist", tag: "Feature", assignee: "Sofia Marín" },
            { id: "c5", title: "Move search to the edge", tag: "Infra", assignee: "Kenji Watanabe" },
          ] },
          { id: "review", title: "In review", cards: [{ id: "c6", title: "Dark mode for charts", tag: "Feature", assignee: "Sofia Marín" }] },
          { id: "done", title: "Done", cards: [{ id: "c7", title: "Invoice PDF export", tag: "Feature", assignee: "Daniel Okafor" }] },
        ]}
      />
    </div>
  );
}
