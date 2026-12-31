"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { OnboardingSteps } from "@/components/presets/onboarding-steps";
import { steps } from "./sample";

export default function OnboardingStepsBasic() {
  const [isDone, setIsDone] = useState(false);

  if (isDone) return <Button onClick={() => setIsDone(false)}>Show the first steps again</Button>;
  return <OnboardingSteps steps={steps} onDone={() => setIsDone(true)} onSkip={() => setIsDone(true)} className="max-w-3xl" />;
}
