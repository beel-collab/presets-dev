"use client";

import { useState } from "react";
import { celebrate } from "@/components/presets/celebrate-button";
import { Checkbox } from "@/components/presets/checkbox";

const tasks = ["Read all chapters", "Turn on two-step sign-in", "Pass the last test"];

export default function CelebrateButtonLastTask() {
  const [done, setDone] = useState(tasks.slice(0, 2));

  return (
    <fieldset className="w-full max-w-xs text-sm">
      <legend className="mb-2 flex w-full justify-between font-medium">
        Security course
        <span className="font-normal text-muted-foreground tabular-nums">
          {done.length} of {tasks.length}
        </span>
      </legend>
      {tasks.map((task) => (
        <label key={task} className="flex cursor-pointer items-center gap-3 border-t py-3">
          <Checkbox
            checked={done.includes(task)}
            onCheckedChange={(checked, { event }) => {
              const next = checked ? [...done, task] : done.filter((other) => other !== task);
              setDone(next);
              const row = event.target instanceof Element && event.target.closest("label");
              if (row && checked && next.length === tasks.length) celebrate(row, 28);
            }}
          />
          {task}
        </label>
      ))}
      <p role="status" className="min-h-5 pt-1 text-muted-foreground">
        {done.length === tasks.length && "You finished the course."}
      </p>
    </fieldset>
  );
}
