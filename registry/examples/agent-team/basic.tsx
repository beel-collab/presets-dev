"use client";

import { AgentTeam } from "@/components/presets/agent-team";
import { useSampleTeam } from "./sample";

export default function AgentTeamBasic() {
  return <AgentTeam {...useSampleTeam()} />;
}
