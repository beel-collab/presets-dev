"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { WorkflowBuilder } from "@/components/presets/workflow-builder";
import { kinds, playTest, runs, save, steps } from "./sample";

const states = [
  { value: "ready", label: "Steps" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "failed", label: "Failed" },
];

export default function WorkflowBuilderBasic() {
  const [state, setState] = useState("ready");
  return (
    <div className="grid w-full justify-items-center gap-5">
      <WorkflowBuilder
        // Starts again with each state. In your app, one workflow has one key.
        key={state}
        name="Bug reports"
        steps={state === "loading" ? undefined : state === "empty" ? [] : steps}
        failed={state === "failed"}
        onRetry={() => setState("ready")}
        kinds={kinds}
        runs={state === "empty" ? undefined : runs}
        defaultOpen="sort"
        onTest={playTest}
        onSave={save}
      />
      <SegmentedControl aria-label="What the builder shows" options={states} value={state} onValueChange={setState} />
    </div>
  );
}
