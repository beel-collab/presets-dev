"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { TitleReveal, type TitleRevealProps } from "@/components/presets/title-reveal";

export default function TitleRevealBasic() {
  const [by, setBy] = useState<NonNullable<TitleRevealProps["by"]>>("words");
  const [round, setRound] = useState(0);

  return (
    <div className="grid w-full max-w-2xl justify-items-center gap-10 text-center">
      {/* It plays when it comes into view. A new key plays it again. */}
      <TitleReveal key={`${by} ${round}`} by={by} className="text-4xl leading-tight font-semibold tracking-tight sm:text-6xl sm:leading-[1.08]">
        Deploy on Friday, and sleep well on Saturday
      </TitleReveal>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <SegmentedControl
          aria-label="How it appears"
          className="max-sm:text-sm"
          value={by}
          onValueChange={setBy}
          options={[
            { value: "words", label: "Words" },
            { value: "letters", label: "Letters" },
            { value: "lines", label: "Lines" },
            { value: "wipe", label: "Wipe" },
            { value: "blur", label: "Blur" },
          ]}
        />
        <Button variant="outline" onClick={() => setRound(round + 1)}>
          Replay
        </Button>
      </div>
    </div>
  );
}
