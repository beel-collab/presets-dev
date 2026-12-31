"use client";

import { useRef } from "react";
import { Redaction } from "@/components/presets/redaction";

export default function RedactionNothingFound() {
  const tries = useRef(0);
  return (
    <Redaction
      text="Make this shorter. We want to change the prices of all plans in spring, and nobody outside the team knows about it yet."
      defaultParts={[]}
      to="the writing helper"
      onBack={() => {}}
      // Stands in for your server. The first time fails, so you can see it.
      onSend={async () => {
        await new Promise((done) => setTimeout(done, 900));
        if (tries.current++ === 0) throw new Error("No connection");
      }}
      className="max-w-xl"
    />
  );
}
