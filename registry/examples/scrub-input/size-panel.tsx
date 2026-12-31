"use client";

import { useState } from "react";
import { ScrubInput } from "@/components/presets/scrub-input";

export default function ScrubInputSizePanel() {
  const [box, setBox] = useState({ width: 168, height: 96, radius: 12, turn: 0 });
  const change = (part: keyof typeof box) => ({
    value: box[part],
    onValueChange: (value: number | null) => setBox((now) => ({ ...now, [part]: value ?? 0 })),
    className: "h-8",
  });

  return (
    <div className="@container w-full max-w-xl">
      <div className="grid overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) @lg:grid-cols-[1fr_17rem]">
        <div className="grid h-56 place-items-center overflow-hidden border-b bg-muted @lg:h-64 @lg:border-r @lg:border-b-0">
          <div className="relative outline-2 outline-offset-3 outline-chart-3" style={{ width: box.width, height: box.height, transform: `rotate(${box.turn}deg)` }}>
            <div className="grid size-full place-items-center overflow-hidden bg-primary font-semibold text-primary-foreground" style={{ borderRadius: box.radius }}>
              Book a table
            </div>
            {["-top-2 -left-2", "-top-2 -right-2", "-bottom-2 -left-2", "-right-2 -bottom-2"].map((corner) => (
              <span key={corner} className={`absolute size-2 rounded-xs border border-chart-3 bg-background ${corner}`} />
            ))}
            <span className="absolute top-full left-1/2 mt-4 -translate-x-1/2 rounded-sm bg-purple-soft px-1.5 py-0.5 text-xs whitespace-nowrap text-purple-ink tabular-nums">
              {box.width} × {box.height}
            </span>
          </div>
        </div>
        <fieldset className="self-center p-4">
          <legend className="sr-only">Layout</legend>
          <p aria-hidden="true" className="mb-3 text-sm font-semibold">
            Layout
          </p>
          <div className="grid grid-cols-2 gap-2">
            <ScrubInput label="W" aria-label="Width" unit="px" units={{ rem: 16 }} min={8} max={220} {...change("width")} />
            <ScrubInput label="H" aria-label="Height" unit="px" units={{ rem: 16 }} min={8} max={180} {...change("height")} />
            <ScrubInput label={<Corner />} aria-label="Corner radius" unit="px" units={{ rem: 16 }} min={0} max={90} {...change("radius")} />
            <ScrubInput label={<Turn />} aria-label="Rotation" unit="°" min={-180} max={180} {...change("turn")} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Drag a label, or type a sum such as 24*2+4.</p>
        </fieldset>
      </div>
    </div>
  );
}

function Corner() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
      <path d="M5 19v-5a9 9 0 0 1 9-9h5" />
    </svg>
  );
}

function Turn() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 5v14h14M5 11a8 8 0 0 1 8 8" />
    </svg>
  );
}
