"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ContextMeter } from "@/components/presets/context-meter";

export default function ContextMeterBar() {
  const [isShort, setIsShort] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function shorten() {
    setIsSaving(true);
    // Replace this wait with a call that turns the old messages into a summary.
    await new Promise((done) => setTimeout(done, 1200));
    setIsSaving(false);
    setIsShort(true);
  }

  return (
    <div className="grid w-full max-w-sm gap-4">
      <ContextMeter
        className="rounded-xl border border-transparent bg-card p-4 shadow-(--shadow-box)"
        limit={200_000}
        parts={[
          { name: "Instructions", value: 6_400 },
          { name: "Tools", value: 18_200 },
          { name: "Files", value: 51_000 },
          { name: "Chat", value: isShort ? 9_300 : 98_600 },
        ]}
      >
        <Button size="sm" loading={isSaving} onClick={shorten}>
          Shorten the chat
        </Button>
        <Button size="sm" variant="secondary" disabled={isSaving}>
          Start a new chat
        </Button>
      </ContextMeter>
      <Button size="sm" variant="ghost" className={isShort ? "justify-self-center text-muted-foreground" : "invisible"} onClick={() => setIsShort(false)}>
        Fill it up again
      </Button>
    </div>
  );
}
