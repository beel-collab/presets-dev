"use client";

import { useState } from "react";
import { Redaction } from "@/components/presets/redaction";
import { putBack } from "@/components/presets/redaction-text";
import { answerTo, letter, parts } from "./sample";

export default function RedactionBasic() {
  const [answer, setAnswer] = useState("");
  return (
    <div className="w-full max-w-4xl">
      <Redaction
        text={letter}
        defaultParts={parts}
        onSend={async (safe) => {
          setAnswer("");
          setAnswer(putBack(await answerTo(safe), safe.originals));
        }}
      />
      {answer && (
        <div role="status" className="mt-4 rounded-2xl bg-muted p-4 text-sm leading-relaxed whitespace-pre-wrap transition-[opacity,translate] duration-300 motion-reduce:transition-none starting:translate-y-2 starting:opacity-0">
          <p className="mb-3 text-sm text-muted-foreground">The answer, with the real words put back</p>
          {answer}
        </div>
      )}
    </div>
  );
}
