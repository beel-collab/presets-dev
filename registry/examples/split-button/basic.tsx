"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { SplitButton } from "@/components/presets/split-button";
import { photos } from "@/registry/examples/cover-flow/photos";

const actions = [
  { id: "now", label: "Send now" },
  { id: "morning", label: "Send tomorrow at 9:00", description: "When most of your readers open their mail" },
  { id: "test", label: "Send a test to me", description: "Only lena@presets.example gets it" },
];
const results: Record<string, string> = {
  now: "Sent to 2,418 readers",
  morning: "Goes out tomorrow at 9:00",
  test: "Test sent to you",
};

export default function SplitButtonBasic() {
  const [result, setResult] = useState("Not sent yet");

  return (
    <article className="w-full max-w-md overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <img src={photos.aurora(896, 352)} alt="Green northern lights over snowy mountains" className="h-44 w-full object-cover" />
      <div className="p-4">
        <h3 className="text-lg font-semibold tracking-tight">Dark mode is here</h3>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">News from Presets to 2,418 readers. Every page now has a dark look too. You find it in your settings.</p>
        <div className="mt-5 flex items-center gap-2 max-sm:flex-wrap">
          <p role="status" className="me-auto text-sm text-muted-foreground max-sm:w-full">
            {result}
          </p>
          <Button variant="secondary" className="max-sm:flex-1">Edit</Button>
          <SplitButton actions={actions} onRun={(id) => setResult(results[id])} menuLabel="Other ways to send" className="max-sm:flex-2" />
        </div>
      </div>
    </article>
  );
}
