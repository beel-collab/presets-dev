"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { TitleReveal } from "@/components/presets/title-reveal";

export default function TitleRevealBlur() {
  const [round, setRound] = useState(0);

  return (
    <div className="grid w-full max-w-xl justify-items-center gap-8 py-5 text-center">
      <TitleReveal key={round} by="blur" className="text-3xl leading-snug font-medium tracking-tight sm:text-4xl sm:leading-snug">
        Your agent writes the change. You decide if it goes live.
      </TitleReveal>
      <Button variant="outline" size="sm" onClick={() => setRound(round + 1)}>
        Replay
      </Button>
    </div>
  );
}
