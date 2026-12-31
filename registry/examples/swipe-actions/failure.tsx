"use client";

import { useState } from "react";
import { SwipeActions, SwipeActionsRow } from "@/components/presets/swipe-actions";
import { toast } from "@/components/presets/toast";
import { checkIcon, deleteIcon } from "@/registry/examples/swipe-actions/icons";

// Stands in for your server. It refuses to delete the task that is shared.
async function removeTask(id: string) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  if (id === "2") throw new Error("Shared with 3 people");
}

export default function SwipeActionsFailure() {
  const [tasks, setTasks] = useState([
    { id: "1", title: "Answer the support questions", due: "Today" },
    { id: "2", title: "Agree on the launch date", due: "Tomorrow, shared with 3 people" },
    { id: "3", title: "Renew the test certificate", due: "Friday" },
  ]);
  const drop = (id: string) => setTasks((now) => now.filter((task) => task.id !== id));

  return (
    <SwipeActions aria-label="Tasks" className="max-w-md">
      {tasks.map(({ id, title, due }) => (
        <SwipeActionsRow
          key={id}
          label={title}
          start={[{ label: "Done", icon: checkIcon, tone: "green", onAction: () => drop(id) }]}
          end={[
            {
              label: "Delete",
              icon: deleteIcon,
              tone: "red",
              onAction: async () => {
                try {
                  await removeTask(id);
                  drop(id);
                } catch (error) {
                  toast("The task is still there", { type: "error", description: "Only the person who shared it can delete it." });
                  // Tells the row to come back.
                  throw error;
                }
              },
            },
          ]}
        >
          <div className="px-4 py-3 text-sm">
            <p className="truncate font-medium">{title}</p>
            <p className="truncate text-muted-foreground">{due}</p>
          </div>
        </SwipeActionsRow>
      ))}
    </SwipeActions>
  );
}
