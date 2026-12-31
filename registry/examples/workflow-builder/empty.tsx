"use client";

import { WorkflowBuilder } from "@/components/presets/workflow-builder";
import { kinds, playTest, save } from "./sample";

export default function WorkflowBuilderEmpty() {
  return <WorkflowBuilder name="New workflow" steps={[]} kinds={kinds} onTest={playTest} onSave={save} />;
}
