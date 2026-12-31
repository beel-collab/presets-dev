"use client";

import { useState } from "react";
import { type Reaction, Reactions } from "@/components/presets/reactions";
import { toast } from "@/components/presets/toast";

// Replace with a call to your server. This one always fails, to show what happens then.
function save(change: { emoji: string; added: boolean }) {
  return new Promise<void>((_, reject) => setTimeout(() => reject(new Error(`No connection, ${change.emoji} was not saved`)), 900));
}

export default function ReactionsSaved() {
  const [reactions, setReactions] = useState<Reaction[]>([{ emoji: "👍", name: "thumbs up", count: 12, people: ["Owen Adams", "Paige Nash"] }]);

  return (
    <Reactions
      value={reactions}
      onValueChange={async (next, change) => {
        const before = reactions;
        setReactions(next);
        try {
          await save(change);
        } catch {
          setReactions(before);
          toast("Your reaction was not saved", { type: "error" });
        }
      }}
    />
  );
}
