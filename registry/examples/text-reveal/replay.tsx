"use client";

import { Fragment, type ReactNode, useState } from "react";
import { Button } from "@/components/presets/button";

/** Only for these examples. A new key plays the text again. */
export function Replay({ children }: { children: ReactNode }) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-8 text-center">
      <Fragment key={round}>{children}</Fragment>
      <Button variant="outline" size="sm" onClick={() => setRound(round + 1)}>
        Replay
      </Button>
    </div>
  );
}
