"use client";

import { useState } from "react";
import { AgentSteps } from "@/components/presets/agent-steps";
import { Button } from "@/components/presets/button";

const languages = ["Arabic", "Bengali", "Chinese", "Czech", "Danish", "Dutch", "English", "Estonian", "Finnish", "French", "German", "Greek", "Hebrew", "Hindi", "Hungarian", "Icelandic", "Indonesian", "Irish", "Italian", "Japanese", "Korean", "Latvian", "Lithuanian", "Malay", "Norwegian", "Persian", "Polish", "Portuguese", "Romanian", "Serbian", "Slovak", "Slovenian", "Spanish", "Swahili", "Swedish", "Tamil", "Thai", "Turkish", "Ukrainian", "Vietnamese"];

export default function AgentStepsLong() {
  const [at, setAt] = useState(12);
  return (
    <AgentSteps
      className="max-w-lg"
      title="Translate the help center"
      steps={languages.map((language, index) => ({
        id: language,
        title: language,
        status: index === 7 ? "failed" : index < at ? "done" : index === at ? "running" : "waiting",
        startedAt: index < at ? 0 : undefined,
        endedAt: index < at ? 21_000 + index * 1700 : undefined,
      }))}
    >
      <Button size="sm" variant="secondary" onClick={() => setAt(at + 1)} disabled={at === languages.length} focusableWhenDisabled>
        Finish this step
      </Button>
    </AgentSteps>
  );
}
