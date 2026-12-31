"use client";

import { OnboardingSurvey } from "@/components/presets/onboarding-survey";
import { questions, setup } from "./sample";

export default function OnboardingSurveyBasic() {
  // In your app, onOpen goes to the first page.
  return <OnboardingSurvey questions={questions} setup={setup} openLabel="Open Presets" onOpen={() => {}} />;
}
