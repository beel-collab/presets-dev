"use client";

import { StepForm } from "@/components/presets/step-form";
import { noAnswers, steps } from "./steps";

// Stands in for your server. It takes a moment and always works.
const send = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function StepFormBasic() {
  return (
    <StepForm
      title="Book a training for your team"
      steps={steps}
      noAnswers={noAnswers}
      thanks={({ email }) => ({ title: "Your request is on its way", text: `We check the day and write to ${email} by tomorrow evening.` })}
      sendLabel="Send request"
      againLabel="Book another training"
      onSubmit={send}
    />
  );
}
