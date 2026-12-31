"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { VoiceMode, type VoiceState } from "@/components/presets/voice-mode";

const states: { value: VoiceState; label: string }[] = [
  { value: "listening", label: "Listens" },
  { value: "thinking", label: "Thinks" },
  { value: "speaking", label: "Speaks" },
  { value: "failed", label: "Failed" },
];
const turns = [
  { id: "1", from: "person" as const, text: "When was the last deployment?" },
  { id: "2", from: "ai" as const, text: "The last one went live at 23:48 from the main branch, and it changed the", spoken: 45, interrupted: true },
  { id: "3", from: "person" as const, text: "And on Sunday?" },
];
// Stands in for the real sound.
const level = () => 0.5 + 0.3 * Math.sin(performance.now() / 130) * Math.sin(performance.now() / 410);
const nothing = () => {};

export default function VoiceModeStates() {
  const [state, setState] = useState<VoiceState>("speaking");
  const [muted, setMuted] = useState(false);
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-4">
      <SegmentedControl aria-label="State" options={states} value={state} onValueChange={setState} className="w-full" />
      <VoiceMode state={state} level={level} turns={turns} muted={muted} onMutedChange={setMuted} onInterrupt={() => setState("listening")} onEnd={nothing} onRetry={() => setState("listening")} className="h-[37.5rem]" />
    </div>
  );
}
