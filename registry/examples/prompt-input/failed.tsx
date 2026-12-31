"use client";

import { PromptInput } from "@/components/presets/prompt-input";

export default function PromptInputFailed() {
  return (
    <PromptInput
      className="max-w-xl"
      label="Message that will not send"
      defaultValue="Compare the two offers and tell me which one costs less over three years."
      onSend={async () => {
        await new Promise((resolve) => setTimeout(resolve, 900));
        throw new Error("No connection");
      }}
    />
  );
}
