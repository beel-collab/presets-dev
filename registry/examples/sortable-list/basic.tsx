"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { SortableList } from "@/components/presets/sortable-list";

const plan = [
  { id: "1", name: "Fix the slow search", owner: "Owen Adams", kind: "Bug", tint: "red" },
  { id: "2", name: "Invite people by link", owner: "Lena Hoff", kind: "New", tint: "blue" },
  { id: "3", name: "Dark mode for emails", owner: "Paige Nash", kind: "Design", tint: "purple" },
  { id: "4", name: "Export to a spreadsheet", owner: "Sam Ortiz", kind: "New", tint: "blue" },
  { id: "5", name: "Weekly summary", owner: "Lena Hoff", kind: "Design", tint: "purple" },
] as const;

export default function SortableListBasic() {
  const [tasks, setTasks] = useState<(typeof plan)[number][]>([...plan]);

  return (
    <div className="w-full max-w-md">
      <h3 className="mb-3 font-semibold">What to build next</h3>
      <SortableList label="What to build next" items={tasks} onItemsChange={setTasks}>
        {({ name, owner, kind, tint }) => (
          <span className="flex items-center gap-3">
            <span className="min-w-0 flex-1 text-pretty font-medium">{name}</span>
            <Badge variant={tint === "red" ? "destructive" : tint}>{kind}</Badge>
            <Avatar name={owner} size="sm" />
          </span>
        )}
      </SortableList>
    </div>
  );
}
