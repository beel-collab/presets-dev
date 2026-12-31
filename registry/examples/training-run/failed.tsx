"use client";

import { TrainingRun } from "@/components/presets/training-run";
import { failed } from "./sample";

export default function TrainingRunFailed() {
  return (
    <TrainingRun
      run={failed}
      // Stands in for your server, which has no free machine now.
      onContinue={() => new Promise((_, reject) => setTimeout(() => reject(new Error("No free machine")), 800))}
    />
  );
}
