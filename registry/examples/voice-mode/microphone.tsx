"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { openMicrophone, type VoiceSource } from "@/components/presets/voice-microphone";
import { VoiceMode, type VoiceState } from "@/components/presets/voice-mode";

/** The shape follows your real voice. Nothing leaves your browser, so there is also no answer. */
export default function VoiceModeMicrophone() {
  const [state, setState] = useState<VoiceState | "off">("off");
  const [muted, setMuted] = useState(false);
  const source = useRef<VoiceSource>(undefined);

  useEffect(() => () => source.current?.cancel(), []);
  const level = useCallback(() => source.current?.level() ?? 0, []);

  async function start() {
    setState("connecting");
    try {
      source.current = await openMicrophone();
      setState("listening");
    } catch {
      setState("failed");
    }
  }
  function end() {
    source.current?.cancel();
    source.current = undefined;
    setState("off");
  }

  if (state === "off") return <Button onClick={start}>Try it with your microphone</Button>;
  return (
    <VoiceMode
      state={state}
      level={level}
      turns={[]}
      muted={muted}
      onMutedChange={setMuted}
      onInterrupt={() => {}}
      onEnd={end}
      onRetry={start}
      error="The microphone did not open. Allow it for this page, then try again."
      className="h-[37.5rem] max-w-xl"
    />
  );
}
