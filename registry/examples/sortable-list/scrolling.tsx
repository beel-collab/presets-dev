"use client";

import { useState } from "react";
import { SortableList } from "@/components/presets/sortable-list";

const lessons = Array.from({ length: 40 }, (_, index) => ({
  id: `${index}`,
  name: `Lesson ${index + 1}`,
  // Rows may have different heights.
  about: index % 4 === 1 ? "With a short exercise at the end, and a page of notes to print." : "",
}));

export default function SortableListScrolling() {
  const [items, setItems] = useState(lessons);

  return (
    <div role="group" aria-label="Course" className="h-80 w-full max-w-sm overflow-y-auto rounded-xl border bg-background p-3">
      <SortableList label="Lessons" items={items} onItemsChange={setItems}>
        {({ name, about }) => (
          <>
            <p>{name}</p>
            {about && <p className="mt-0.5 text-xs text-muted-foreground">{about}</p>}
          </>
        )}
      </SortableList>
    </div>
  );
}
