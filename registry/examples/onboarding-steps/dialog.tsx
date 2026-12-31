"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/presets/dialog";
import { OnboardingSteps } from "@/components/presets/onboarding-steps";
import { steps } from "./sample";

export default function OnboardingStepsDialog() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="secondary" />}>See how it works</DialogTrigger>
      <DialogContent aria-label="How it works" showCloseButton={false} className="block rounded-3xl border-0 p-0">
        <OnboardingSteps steps={steps} onDone={close} onSkip={close} />
      </DialogContent>
    </Dialog>
  );
}
