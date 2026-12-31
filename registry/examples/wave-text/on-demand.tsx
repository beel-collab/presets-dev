"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { WaveText } from "@/components/presets/wave-text";

export default function WaveTextOnDemand() {
  const [people, setPeople] = useState(3);
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <div>
        <p className="text-lg font-semibold">
          <WaveText play={people}>{`${people} people are coming`}</WaveText>
        </p>
        <p className="text-sm text-muted-foreground">Design review, Friday at two</p>
      </div>
      <Button size="sm" onClick={() => setPeople(people + 1)}>
        Add one
      </Button>
    </div>
  );
}
