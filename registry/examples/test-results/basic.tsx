"use client";

import { TestResults } from "@/components/presets/test-results";
import { askAgain, sampleCases } from "./sample";

// Stands in for your server. It takes a moment and always works.
const saveVerdict = () => new Promise((resolve) => setTimeout(resolve, 400));

export default function TestResultsBasic() {
  return <TestResults title="Answers in the help center" cases={sampleCases} versions={{ before: "Version 4", after: "Version 5" }} onVerdict={saveVerdict} onRunAgain={askAgain} />;
}
