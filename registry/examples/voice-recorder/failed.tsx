"use client";

import { useRef } from "react";
import { VoiceRecorder } from "@/components/presets/voice-recorder";
import { makeNote } from "@/registry/examples/audio-player/tune";

/** Stands in for the microphone, so this example works without asking. Leave source out to use the real one. */
async function pretend() {
  const start = performance.now();
  const level = () => {
    const time = (performance.now() - start) / 1000;
    return Math.abs(0.1 + 0.45 * Math.sin(time * 1.7) ** 2 + 0.4 * Math.sin(time * 17) * Math.sin(time * 7.3));
  };
  const sound = async () => makeNote(Math.max(Math.round((performance.now() - start) / 1000), 1), 30);
  return { level, pause: sound, stop: sound, resume() {}, cancel() {} };
}

export default function VoiceRecorderFailed() {
  const tries = useRef(0);
  return (
    <VoiceRecorder
      className="max-w-md"
      label="Record with a made-up voice"
      maxSeconds={20}
      source={pretend}
      onSend={async () => {
        await new Promise((resolve) => setTimeout(resolve, 900));
        // The first try fails, to show what people see then.
        if (tries.current++ === 0) throw new Error("No connection");
      }}
    />
  );
}
