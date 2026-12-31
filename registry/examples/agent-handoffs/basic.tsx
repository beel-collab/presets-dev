"use client";

import { AgentHandoffs } from "@/components/presets/agent-handoffs";
import { Button } from "@/components/presets/button";
import { useSampleHandoffs } from "./sample";

export default function AgentHandoffsBasic() {
  const { stops, isOver, replay } = useSampleHandoffs();
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <AgentHandoffs title="People lose their cart after signing in" stops={stops} />
      <Button variant="outline" size="sm" disabled={!isOver} focusableWhenDisabled onClick={replay}>
        Replay
      </Button>
    </div>
  );
}
