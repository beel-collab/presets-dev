"use client";

import { CallSummary } from "@/components/presets/call-summary";
import { call, points, summary } from "./sample";

// Stands in for your server.
const save = () => new Promise<void>((resolve) => setTimeout(resolve, 400));

export default function CallSummaryBasic() {
  return <CallSummary call={call} summary={summary} points={points} defaultPoint="teams" onTaskChange={save} />;
}
