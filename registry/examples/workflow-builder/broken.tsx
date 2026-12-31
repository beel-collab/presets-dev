"use client";

import { WorkflowBuilder } from "@/components/presets/workflow-builder";
import { kinds, playTest, runs, save, steps } from "./sample";

export default function WorkflowBuilderBroken() {
  return <WorkflowBuilder name="Bug reports" steps={steps} kinds={kinds} runs={runs.slice(2)} onTest={playTest} onSave={save} />;
}
