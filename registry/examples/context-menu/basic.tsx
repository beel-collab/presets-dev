"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import {
  ContextMenu,
  ContextMenuCheckbox,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuTrigger,
} from "@/components/presets/context-menu";

const people = ["Lena Hoff", "Owen Adams", "Paige Nash"];

const start = [
  { id: 1, title: "Fix the sign-in on small phones", person: "Lena Hoff", pinned: true },
  { id: 2, title: "Write the notes for version 4.2", person: "Owen Adams", pinned: false },
  { id: 3, title: "Answer the question about exports with more than 10,000 rows", person: "Paige Nash", pinned: false },
];

export default function ContextMenuBasic() {
  const [tasks, setTasks] = useState(start);
  const change = (id: number, next: Partial<(typeof start)[number]>) =>
    setTasks((now) => now.map((task) => (task.id === id ? { ...task, ...next } : task)));

  return (
    <div className="w-full max-w-md">
      <ul className="rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-1.5 text-sm">
        {tasks.map(({ id, title, person, pinned }) => (
          <li key={id}>
            <ContextMenu>
              {/* The row stays marked while its menu is open. */}
              <ContextMenuTrigger tabIndex={0} className="flex items-center gap-3 rounded-md px-3 py-2 outline-ring focus-visible:outline-2 data-popup-open:bg-accent">
                <span className="min-w-0 flex-1 truncate">{title}</span>
                {pinned && (
                  <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-chart-2" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Pinned">
                    <path d="M12 16v5M8 4h8M9 4v6l-3 4v2h12v-2l-3-4V4" />
                  </svg>
                )}
                <Avatar name={person} size="sm" />
              </ContextMenuTrigger>
              <ContextMenuContent className="w-52">
                <ContextMenuItem onClick={() => setTasks((now) => now.flatMap((task) => (task.id === id ? [task, { ...task, id: Math.max(...now.map((each) => each.id)) + 1 }] : task)))}>
                  Duplicate <ContextMenuShortcut>⌘D</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuSub label="Give to">
                  {people.map((name) => (
                    <ContextMenuItem key={name} disabled={name === person} onClick={() => change(id, { person: name })}>
                      {name}
                    </ContextMenuItem>
                  ))}
                </ContextMenuSub>
                <ContextMenuCheckbox checked={pinned} onCheckedChange={(checked) => change(id, { pinned: checked })}>
                  Pinned
                </ContextMenuCheckbox>
                <ContextMenuSeparator />
                <ContextMenuItem variant="destructive" disabled={tasks.length === 1} onClick={() => setTasks((now) => now.filter((task) => task.id !== id))}>
                  Delete <ContextMenuShortcut>⌫</ContextMenuShortcut>
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        <span className="pointer-coarse:hidden">Right click a task</span>
        <span className="hidden pointer-coarse:inline">Press and hold a task</span>
      </p>
    </div>
  );
}
