"use client";

import { PromptEditor } from "@/components/presets/prompt-editor";
import { publishPrompt, runPrompt, sampleAnswers, samplePrompt } from "./sample";

export default function PromptEditorBasic() {
  return <PromptEditor {...samplePrompt} answers={sampleAnswers} run={runPrompt} onPublish={publishPrompt} />;
}
