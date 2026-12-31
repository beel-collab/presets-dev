"use client";

import { useState } from "react";
import { DotLoader, type DotLoaderProps } from "@/components/presets/dot-loader";
import { SegmentedControl } from "@/components/presets/segmented-control";

const states = {
  working: { title: "Reading the logs", text: "From the last 24 hours" },
  done: { title: "3 errors found", text: "All of them in the checkout" },
  empty: { title: "No errors", text: "Nothing went wrong in the last 24 hours" },
  error: { title: "The logs did not open", text: "The server did not answer. Try again in a minute." },
};

export default function DotLoaderBasic() {
  const [status, setStatus] = useState<NonNullable<DotLoaderProps["status"]>>("working");
  return (
    <div className="grid w-full max-w-md justify-items-center gap-5">
      <div className="grid w-full justify-items-center rounded-2xl border border-transparent bg-card px-5 py-12 text-center text-sm shadow-(--shadow-box)">
        <DotLoader status={status} labels={{ working: states.working.title, done: states.done.title, empty: states.empty.title, error: states.error.title }} className="size-16" />
        <p className="mt-6 text-base font-semibold">{states[status].title}</p>
        <p className="mt-0.5 text-pretty text-muted-foreground">{states[status].text}</p>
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
