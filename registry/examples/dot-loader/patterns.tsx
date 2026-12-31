"use client";

import { useState } from "react";
import { DotLoader, type DotLoaderProps } from "@/components/presets/dot-loader";
import { SegmentedControl } from "@/components/presets/segmented-control";

const patterns = ["wave", "ripple", "orbit", "spiral", "snake", "rain", "twinkle"] as const;

export default function DotLoaderPatterns() {
  const [status, setStatus] = useState<NonNullable<DotLoaderProps["status"]>>("working");
  return (
    <div className="grid justify-items-center gap-10">
      <div className="flex max-w-lg flex-wrap justify-center gap-x-10 gap-y-8 sm:gap-x-16">
        {patterns.map((pattern) => (
          <figure key={pattern} className="grid justify-items-center gap-4">
            <DotLoader pattern={pattern} status={status} className="size-16" />
            <figcaption className="text-sm text-muted-foreground capitalize">{pattern}</figcaption>
          </figure>
        ))}
      </div>
      <SegmentedControl
        aria-label="Status"
        value={status}
        onValueChange={setStatus}
        options={[
          { value: "working", label: "Loading" },
          { value: "done", label: "Done" },
          { value: "empty", label: "Empty" },
          { value: "error", label: "Failed" },
        ]}
      />
    </div>
  );
}
