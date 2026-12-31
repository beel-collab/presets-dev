"use client";

import { useState } from "react";
import { Toolbar } from "@/components/presets/toolbar";
import { photos } from "@/registry/examples/cover-flow/photos";
import { icons } from "@/registry/examples/toolbar/icons";

type Kind = "note" | "comment" | "link";

export default function ToolbarUpright() {
  const [kind, setKind] = useState<Kind>("comment");
  const [marks, setMarks] = useState<{ kind: Kind; x: number; y: number }[]>([
    { kind: "comment", x: 58, y: 24 },
    { kind: "note", x: 44, y: 66 },
  ]);
  const pick = (id: Kind, label: string) => ({ id, label, icon: icons[id], active: kind === id, onSelect: () => setKind(id) });

  return (
    <div className="relative h-80 w-full max-w-xl overflow-hidden rounded-2xl border bg-muted">
      <img src={photos.coast(1200, 720)} alt="Steep green cliffs beside a turquoise sea and a beach" width={600} height={360} className="size-full object-cover" />
      <button
        type="button"
        aria-label="Put a mark on the picture"
        className="absolute inset-0 cursor-crosshair rounded-2xl outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
        onClick={(event) => {
          const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
          // With the keyboard there is no place, so the mark goes to the middle.
          const [x, y] = event.detail ? [((event.clientX - left) / width) * 100, ((event.clientY - top) / height) * 100] : [50, 50];
          setMarks([...marks, { kind, x, y }]);
        }}
      />
      {marks.map(({ kind: own, x, y }, index) => (
        <span key={index} style={{ left: `${x}%`, top: `${y}%` }} className="pointer-events-none absolute grid size-9 -translate-1/2 place-items-center rounded-full bg-popover text-popover-foreground shadow-md [&_svg]:size-4.5">
          {icons[own]}
        </span>
      ))}
      <div className="absolute inset-y-4 start-4">
        <Toolbar
          aria-label="Marks"
          orientation="vertical"
          groups={[
            { label: "Kind", tools: [pick("note", "Note"), pick("comment", "Comment"), pick("link", "Link")] },
            {
              label: "Change",
              tools: [
                { id: "undo", label: "Take back", icon: icons.undo, disabled: !marks.length, onSelect: () => setMarks(marks.slice(0, -1)) },
                { id: "remove", label: "Remove all", icon: icons.remove, disabled: !marks.length, onSelect: () => setMarks([]) },
              ],
            },
          ]}
        />
      </div>
    </div>
  );
}
