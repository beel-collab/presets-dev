"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { Progress } from "@/components/presets/progress";

const total = 248;

export default function ProgressRing() {
  const [step, setStep] = useState(0);

  // Sample import. Replace it with your own: null until the total is known, then the count.
  useEffect(() => {
    if (step === 0 || step === 8) return;
    const timer = setTimeout(() => setStep(step + 1), step === 1 ? 2200 : 450);
    return () => clearTimeout(timer);
  }, [step]);

  const imported = Math.round((Math.max(step - 1, 0) / 7) * total);
  return (
    <div className="flex w-full max-w-md flex-wrap items-center justify-between gap-4 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <Progress
        shape="ring"
        label="Contacts from Lisbon"
        value={step === 1 ? null : imported}
        max={total}
        valueText={step === 0 ? "Not started" : step === 1 ? "Counting contacts" : `${imported} of ${total}`}
        done={`${total} imported`}
      />
      <Button variant="secondary" size="sm" disabled={step > 0 && step < 8} focusableWhenDisabled onClick={() => setStep(1)}>
        {step === 8 ? "Import again" : "Import"}
      </Button>
    </div>
  );
}
