"use client";

import { useState } from "react";
import { Slider } from "@/components/presets/slider";
import { Toolbar, type Tool } from "@/components/presets/toolbar";
import { icons } from "@/registry/examples/toolbar/icons";

export default function ToolbarNarrow() {
  const [width, setWidth] = useState(300);
  const [on, setOn] = useState(["bold", "list"]);
  const [place, setPlace] = useState("left");

  const mark = (id: keyof typeof icons, label: string, keys?: string): Tool => ({
    id,
    label,
    keys,
    icon: icons[id],
    active: on.includes(id),
    onSelect: () => setOn(on.includes(id) ? on.filter((one) => one !== id) : [...on, id]),
  });
  const side = (id: "left" | "center" | "right", label: string): Tool => ({ id, label, icon: icons[id], active: place === id, onSelect: () => setPlace(id) });

  return (
    <div className="grid w-full max-w-xl gap-8">
      <div style={{ width, maxWidth: "100%" }}>
        <Toolbar
          aria-label="Text"
          align="start"
          className="shadow-none"
          groups={[
            { label: "Marks", tools: [mark("bold", "Bold", "mod+b"), mark("italic", "Italic", "mod+i"), mark("underline", "Underline", "mod+u"), mark("strike", "Strikethrough")] },
            { label: "Place", tools: [side("left", "Left"), side("center", "Center"), side("right", "Right")] },
            { label: "More", tools: [mark("list", "List"), { id: "link", label: "Link", icon: icons.link, keys: "mod+k" }] },
            { label: "Talk", tools: [{ id: "comment", label: "Comment", icon: icons.comment, showLabel: true, keep: true }] },
          ]}
        />
      </div>
      <div>
        <p className="mb-2 text-sm text-muted-foreground">Make the room for the bar smaller or larger.</p>
        <Slider aria-label="Room for the bar" min={190} max={560} value={width} onValueChange={setWidth} />
      </div>
    </div>
  );
}
