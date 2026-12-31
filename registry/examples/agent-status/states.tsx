"use client";

import { AgentStatus } from "@/components/presets/agent-status";

export default function AgentStatusStates() {
  return (
    <div className="grid w-full max-w-64 gap-3">
      <AgentStatus state="waiting" label="Starts after the build" />
      <AgentStatus state="running" label="Checking the types of all 32 API routes" />
      <AgentStatus state="asking" label="Needs your answer" action={{ label: "Review", onClick: () => {} }} />
      <AgentStatus state="done" label="Review ready" startedAt={0} endedAt={184_000} />
      <AgentStatus state="failed" label="No connection" action={{ label: "Try again", onClick: () => {} }} />
    </div>
  );
}
