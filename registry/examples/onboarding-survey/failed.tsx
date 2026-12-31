"use client";

import { useRef } from "react";
import { OnboardingSurvey, type SurveyAnswers } from "@/components/presets/onboarding-survey";
import { questions, setup } from "./sample";

export default function OnboardingSurveyFailed() {
  const hasFailed = useRef(false);

  // The last step fails the first time.
  function setupWithError(answers: SurveyAnswers) {
    const steps = setup(answers);
    const last = steps[steps.length - 1];
    async function run() {
      await last.run();
      if (hasFailed.current) return;
      hasFailed.current = true;
      throw new Error("No connection");
    }
    return [...steps.slice(0, -1), { ...last, run }];
  }

  return <OnboardingSurvey questions={questions} setup={setupWithError} openLabel="Open Presets" onOpen={() => {}} defaultAnswers={{ product: "agents", team: "5" }} />;
}
