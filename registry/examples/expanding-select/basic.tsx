"use client";

import { useState } from "react";
import { ExpandingSelect } from "@/components/presets/expanding-select";
import { Finished, Step } from "./icons";

const statuses = [
  { value: "open", label: "Open", icon: <Step filled={0} className="text-muted-foreground" /> },
  { value: "started", label: "In progress", icon: <Step filled={50} className="text-chart-2" /> },
  { value: "review", label: "In review", icon: <Step filled={75} className="text-chart-3" /> },
  { value: "done", label: "Done", icon: <Finished /> },
];

const start = [
  { id: 1, title: "Keep the cart at sign-in", who: "Owen Adams", status: "done" },
  { id: 2, title: "Show card errors", who: "Lena Hoff", status: "started" },
  { id: 3, title: "Test with a real card", who: "Sam Ortiz", status: "open" },
];

export default function ExpandingSelectBasic() {
  const [tasks, setTasks] = useState(start);

  return (
    <div className="w-full max-w-lg rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <h3 className="px-4 pt-4 pb-3 font-semibold">Checkout, version 2</h3>
      <ul className="divide-y border-t">
        {tasks.map(({ id, title, who, status }) => (
          <li key={id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <span className="min-w-0">
              <span className="block font-medium">{title}</span>
              <span className="block text-muted-foreground">{who}</span>
            </span>
            <ExpandingSelect
              aria-label={`Status of ${title}`}
              align="end"
              options={statuses}
              value={status}
              onValueChange={(next) => setTasks(tasks.map((task) => (task.id === id ? { ...task, status: next } : task)))}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
