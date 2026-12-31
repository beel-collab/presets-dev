"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { TitleReveal } from "@/components/presets/title-reveal";

export default function TitleRevealLetters() {
  const [round, setRound] = useState(0);

  return (
    <div className="w-full max-w-2xl">
      <p className="text-sm text-muted-foreground">New in version 5</p>
      <TitleReveal key={round} by="letters" className="mt-3 text-5xl leading-none font-semibold tracking-tighter sm:text-7xl">
        Previews for every branch
      </TitleReveal>
      <p className="mt-6 max-w-md text-pretty text-muted-foreground">Push a branch and get an address you can send to your team. It goes away when the branch does.</p>
      <Button variant="outline" size="sm" className="mt-6" onClick={() => setRound(round + 1)}>
        Replay
      </Button>
    </div>
  );
}
