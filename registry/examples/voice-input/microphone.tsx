"use client";

import { useEffect, useState } from "react";
import { PromptInput } from "@/components/presets/prompt-input";
import { VoiceInput } from "@/components/presets/voice-input";

export default function VoiceInputMicrophone() {
  const [sound, setSound] = useState("");
  useEffect(() => () => URL.revokeObjectURL(sound), [sound]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <PromptInput label="Message with your voice" placeholder="Press the microphone to record yourself" onSend={() => {}}>
        <VoiceInput className="ml-auto" maxSeconds={30} onAccept={({ audio }) => audio && setSound(URL.createObjectURL(audio))} />
      </PromptInput>
      {sound && <audio controls src={sound} aria-label="Your recording" className="w-full" />}
    </div>
  );
}
