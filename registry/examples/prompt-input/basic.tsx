"use client";

import { useEffect, useState } from "react";
import { ModelPicker } from "@/components/presets/model-picker";
import { PromptInput, PromptToggle } from "@/components/presets/prompt-input";
import { models } from "@/registry/examples/model-picker/models";

const commands = [
  { name: "summarize", description: "The main points in a few lines" },
  { name: "rewrite", description: "The same text, clearer" },
  { name: "translate", description: "Into another language" },
];
const people = [
  { name: "Lena Hoff", description: "Design" },
  { name: "Owen Adams", description: "Engineering" },
  { name: "Paige Nash", description: "Research" },
  { name: "Sam Ortiz", description: "Support" },
];
// Only the size is real here. In your app these are the files of a saved draft.
const draft = [
  new File([new Uint8Array(248_000)], "release-4.12.pdf", { type: "application/pdf" }),
  new File([new Uint8Array(12_400)], "page-times.csv", { type: "text/csv" }),
];

export default function PromptInputBasic() {
  const [busy, setBusy] = useState(false);

  // Stands in for your server.
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setBusy(false), 4000);
    return () => clearTimeout(timer);
  }, [busy]);

  return (
    <PromptInput
      className="max-w-2xl"
      placeholder="Ask anything, or type / for commands"
      defaultValue="Which pages got slower with this release? Write @Owen Adams a short note about what to fix first."
      defaultFiles={draft}
      commands={commands}
      mentions={people}
      files={{ accept: "image/*,.pdf,.csv,.txt" }}
      busy={busy}
      onSend={() => setBusy(true)}
      onStop={() => setBusy(false)}
    >
      <PromptToggle defaultPressed>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M3.5 12h17M12 3.5c5 5 5 12 0 17-5-5-5-12 0-17Z" />
          <circle cx="12" cy="12" r="8.5" />
        </svg>
        Web
      </PromptToggle>
      <ModelPicker models={models} defaultValue={{ model: "claude-opus-5-6", effort: "high" }} side="top" align="end" className="ms-auto h-9 rounded-full px-2 text-sm max-sm:px-1 pointer-coarse:h-11" />
    </PromptInput>
  );
}
