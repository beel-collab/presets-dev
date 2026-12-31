"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ShortcutRecorder } from "@/components/presets/shortcut-recorder";

const usual = "alt+m";

export default function ShortcutRecorderSingle() {
  const [keys, setKeys] = useState<string | null>("ctrl+alt+m");

  return (
    <div className="w-full max-w-sm rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <h3 className="font-semibold">Mute the microphone</h3>
      <p className="mt-1 text-sm text-pretty text-muted-foreground">Works while you are in a call.</p>
      <ShortcutRecorder label="Mute the microphone" value={keys} onValueChange={setKeys} className="mt-4" />
      <Button variant="ghost" size="sm" className="mt-2 -ms-3" disabled={keys === usual} onClick={() => setKeys(usual)}>
        Go back to the usual keys
      </Button>
    </div>
  );
}
