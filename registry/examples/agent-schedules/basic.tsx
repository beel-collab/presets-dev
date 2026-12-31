"use client";

import { AgentSchedules } from "@/components/presets/agent-schedules";
import { sampleNow, sampleTasks, scheduleCalls } from "./sample";

export default function AgentSchedulesBasic() {
  return <AgentSchedules now={sampleNow} timeZone="Europe/Berlin" tasks={sampleTasks} calls={scheduleCalls} />;
}
