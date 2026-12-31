"use client";

import { ActionButton, type ActionStatus } from "@/components/presets/action-button";

const states: { status: ActionStatus; name: string }[] = [
  { status: "idle", name: "Before" },
  { status: "working", name: "Working" },
  { status: "done", name: "Done" },
  { status: "failed", name: "Failed" },
];

export default function ActionButtonStates() {
  return (
    <ul className="grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
      {states.map(({ status, name }) => (
        <li key={status} className="flex flex-col items-center gap-2.5 text-sm text-muted-foreground">
          <ActionButton status={status} words={{ working: "Publishing", done: "Published" }}>
            Publish page
          </ActionButton>
          {name}
        </li>
      ))}
    </ul>
  );
}
