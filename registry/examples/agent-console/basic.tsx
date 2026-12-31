"use client";

import { AgentConsole } from "@/components/presets/agent-console";
import { Button } from "@/components/presets/button";
import { useSampleConsole } from "./sample";

export default function AgentConsoleBasic() {
  const { replay, ...props } = useSampleConsole();
  const isOver = props.session.state === "done" || props.session.state === "stopped";
  return (
    <div className="grid w-full max-w-4xl justify-items-center gap-4">
      <AgentConsole {...props} />
      <Button variant="outline" size="sm" disabled={!isOver} focusableWhenDisabled onClick={replay}>
        Replay
      </Button>
    </div>
  );
}
