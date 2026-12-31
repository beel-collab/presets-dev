"use client";

import { useState } from "react";
import { PromptInput } from "@/components/presets/prompt-input";
import { VoiceInput } from "@/components/presets/voice-input";

const spoken = "Write a test for the refund that failed on Monday. And ask Owen for a review before we release the new checkout on Thursday at four.".split(" ");

/** Stands in for the microphone and a speech service, so this example works without asking. Leave source out to use the real microphone. */
function speak(onWords: (sure: string, unsure: string) => void) {
  const start = performance.now();
  let count = 7;
  const timer = setInterval(() => {
    count++;
    // A service often changes the last few words while it hears more.
    const sure = count > spoken.length ? spoken.length : Math.max(count - 3, 0);
    onWords(spoken.slice(0, sure).join(" "), spoken.slice(sure, count).join(" "));
    if (sure === spoken.length) clearInterval(timer);
  }, 280);
  return {
    level() {
      const time = (performance.now() - start) / 1000;
      const loud = count > spoken.length ? 0.15 : 0.9;
      return 0.08 + loud * (0.45 + 0.2 * Math.sin(time * 2.3) + 0.35 * Math.sin(time * 17) * Math.sin(time * 7.3));
    },
    stop: async () => {
      clearInterval(timer);
      return undefined;
    },
    cancel: () => clearInterval(timer),
  };
}

export default function VoiceInputBasic() {
  const [text, setText] = useState("");
  const [words, setWords] = useState({ sure: "", unsure: "" });

  return (
    <PromptInput className="max-w-2xl" placeholder="Ask anything, or press the microphone" value={text} onValueChange={setText} onSend={() => {}}>
      <VoiceInput
        // Only so you see it here right away. In your app people press the microphone.
        autoStart
        className="ms-auto"
        words={words.sure}
        unsureWords={words.unsure}
        source={async () => {
          setWords({ sure: "", unsure: "" });
          return speak((sure, unsure) => setWords({ sure, unsure }));
        }}
        onAccept={({ words }) => setText(`${text} ${words}`.trim())}
      />
    </PromptInput>
  );
}
