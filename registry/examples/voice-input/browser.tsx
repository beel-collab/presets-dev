"use client";

import { useState } from "react";
import { PromptInput } from "@/components/presets/prompt-input";
import { VoiceInput } from "@/components/presets/voice-input";
import { openMicrophone } from "@/components/presets/voice-microphone";

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: { results: Iterable<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

/** The speech service of the browser. Firefox has none, so there it only records. */
function listen(onWords: (sure: string, unsure: string) => void): Recognition | undefined {
  const browser = window as unknown as Record<string, (new () => Recognition) | undefined>;
  const Service = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  if (!Service) return;
  const service = new Service();
  service.lang = navigator.language;
  service.continuous = true;
  service.interimResults = true;
  service.onresult = ({ results }) => {
    const parts = [...results];
    const write = (final: boolean) => parts.filter(({ isFinal }) => isFinal === final).map((part) => part[0].transcript).join("");
    onWords(write(true), write(false));
  };
  service.start();
  return service;
}

export default function VoiceInputBrowser() {
  const [text, setText] = useState("");
  const [words, setWords] = useState({ sure: "", unsure: "" });

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <PromptInput label="Message with live words" placeholder="Press the microphone and speak" value={text} onValueChange={setText} onSend={() => {}}>
        <VoiceInput
          className="ms-auto"
          words={words.sure}
          unsureWords={words.unsure}
          source={async () => {
            setWords({ sure: "", unsure: "" });
            const microphone = await openMicrophone();
            const service = listen((sure, unsure) => setWords({ sure, unsure }));
            return {
              level: microphone.level,
              stop() {
                service?.stop();
                return microphone.stop();
              },
              cancel() {
                service?.abort();
                microphone.cancel();
              },
            };
          }}
          onAccept={({ words }) => setText(`${text} ${words}`.trim())}
        />
      </PromptInput>
      <p className="px-4 text-sm text-pretty text-muted-foreground">To write the words, your browser may send your voice to the company that makes it.</p>
    </div>
  );
}
