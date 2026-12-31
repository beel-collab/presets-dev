"use client";

import { useSyncExternalStore } from "react";
import { type PanelSize, ResizablePanel, ResizablePanels } from "@/components/presets/resizable-panels";
import { ScrollArea } from "@/components/presets/scroll-area";

const key = "output-height";
const never = () => () => {};

export default function ResizablePanelsRemember() {
  // Read after the first render, so the server and the browser start the same.
  const saved = useSyncExternalStore(never, () => localStorage.getItem(key), () => null);

  return (
    <div className="h-80 w-full max-w-xl overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <ResizablePanels orientation="vertical">
        <ResizablePanel minSize={80}>
          <ScrollArea orientation="both" label="Code" className="h-full">
            <pre className="p-4 font-mono text-xs leading-6">{`export function total(items) {
  return items.reduce(
    (sum, item) => sum + item.price * item.count,
    0,
  );
}`}</pre>
          </ScrollArea>
        </ResizablePanel>
        <ResizablePanel
          label="output"
          edge="start"
          defaultSize="40%"
          minSize="20%"
          savedSize={(saved as PanelSize | null) ?? undefined}
          onSizeChange={(size) => localStorage.setItem(key, String(size))}
          collapsible
        >
          <ScrollArea orientation="both" label="Output" className="h-full">
            <pre className="p-4 font-mono text-xs leading-6 text-muted-foreground">{`3 tests passed in 41 ms

  adds up the prices
  counts items more than once
  is 0 for an empty cart`}</pre>
          </ScrollArea>
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}
