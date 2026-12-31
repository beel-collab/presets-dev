"use client";

import { Button } from "@/components/presets/button";
import { VoiceMode } from "@/components/presets/voice-mode";
import { useSampleTalk } from "./sample";

export default function VoiceModeBasic() {
  // Your own microphone, speech service and voice go here.
  const { talking, voice, start } = useSampleTalk();

  if (!talking) return <Button onClick={start}>Talk to the release helper</Button>;
  return <VoiceMode {...voice} className="h-[37.5rem] max-w-xl" />;
}
