"use client";

import { JourneyFlow } from "@/components/presets/journey-flow";

export default function JourneyFlowStates() {
  return (
    <div className="grid w-full gap-6">
      <JourneyFlow />
      <JourneyFlow failed onRetry={() => {}} />
    </div>
  );
}
