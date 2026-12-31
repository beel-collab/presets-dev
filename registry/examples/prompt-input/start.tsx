"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { PromptInput } from "@/components/presets/prompt-input";

const ideas = [
  { label: "Plan a week of meals", text: "Plan five dinners for two people. We have " },
  { label: "Prepare a meeting", text: "Write an agenda for a 30 minute meeting about " },
  { label: "Explain a contract", text: "Explain this contract in plain words. What should I ask before I sign?" },
];

export default function PromptInputStart() {
  const [text, setText] = useState("");
  const box = useRef<HTMLFormElement>(null);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <h2 className="text-center text-2xl font-semibold tracking-tight text-balance">Good morning, Lena</h2>
      <PromptInput ref={box} label="First message" placeholder="What do you need today?" value={text} onValueChange={setText} files={{}} onSend={() => {}} />
      <div className="flex flex-wrap justify-center gap-2">
        {ideas.map(({ label, text: start }) => (
          <Button
            key={label}
            variant="secondary"
            size="sm"
            className="rounded-full"
            onClick={() => {
              setText(start);
              // People finish the sentence themselves.
              box.current?.querySelector("textarea")?.focus();
            }}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
