"use client";

import { AiSidePanel } from "@/components/presets/ai-side-panel";
import { askAboutPage, pageQuestions, passageQuestions, sampleChanges, sampleMessages, samplePage } from "./sample";

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 400));

export default function AiSidePanelBasic() {
  return (
    <AiSidePanel
      page={samplePage}
      messages={sampleMessages}
      changes={sampleChanges}
      ask={askAboutPage}
      onPageChange={save}
      pageQuestions={pageQuestions}
      passageQuestions={passageQuestions}
    />
  );
}
