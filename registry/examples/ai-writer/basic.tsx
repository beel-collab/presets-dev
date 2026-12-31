"use client";

import { AiWriter } from "@/components/presets/ai-writer";
import { rewriteText, sampleChange, sampleText, sampleTitle } from "./sample";

export default function AiWriterBasic() {
  // Your app saves the page in onChange, a moment after the last call.
  return <AiWriter className="px-1.5" title={sampleTitle} text={sampleText} suggestion={sampleChange} rewrite={rewriteText} onChange={() => {}} />;
}
