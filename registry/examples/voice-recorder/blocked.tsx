"use client";

import { VoiceRecorder } from "@/components/presets/voice-recorder";

export default function VoiceRecorderBlocked() {
  return (
    <VoiceRecorder
      className="max-w-md"
      label="Press the microphone to see what people see"
      onSend={() => {}}
      source={async () => {
        throw new DOMException("", "NotAllowedError");
      }}
    />
  );
}
