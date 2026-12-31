"use client";

import { AgentTasks } from "@/components/presets/agent-tasks";
import { useSampleTasks } from "./sample";

export default function AgentTasksBasic() {
  // Opens the task that failed. Without defaultOpen, it is the first one that needs a person.
  return <AgentTasks {...useSampleTasks()} defaultOpen="vitest" />;
}
