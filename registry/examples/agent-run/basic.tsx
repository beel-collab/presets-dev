"use client";

import { AgentRun } from "@/components/presets/agent-run";
import { useSampleRun } from "./sample";

export default function AgentRunBasic() {
  return <AgentRun {...useSampleRun()} />;
}
