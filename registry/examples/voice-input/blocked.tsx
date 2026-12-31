"use client";

import { PromptInput } from "@/components/presets/prompt-input";
import { VoiceInput } from "@/components/presets/voice-input";

export default function VoiceInputBlocked() {
  return (
    <PromptInput className="max-w-xl" label="Message without a microphone" placeholder="Press the microphone to see what people see" onSend={() => {}}>
      <VoiceInput
        className="ml-auto"
        onAccept={() => {}}
        source={async () => {
          throw new DOMException("", "NotAllowedError");
        }}
      />
    </PromptInput>
  );
}
