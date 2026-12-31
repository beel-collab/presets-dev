"use client";

import { useState } from "react";
import { Stepper } from "@/components/presets/stepper";

export default function StepperError() {
  const [current, setCurrent] = useState(3);
  return (
    <Stepper
      className="max-w-3xl"
      current={current}
      onStepSelect={setCurrent}
      steps={[
        { title: "Company" },
        { title: "Tax details", error: "The tax number has a digit too many" },
        { title: "Team", optional: true },
        { title: "Review" },
      ]}
    />
  );
}
