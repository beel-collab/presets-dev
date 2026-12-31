"use client";

import { TrainingRun } from "@/components/presets/training-run";

export default function TrainingRunWaiting() {
  return (
    <TrainingRun
      run={{ name: "Ticket topics", about: "9,400 examples, on top of Presets Small", state: "waiting", points: [], steps: 900 }}
      // Stands in for your server.
      onStop={() => new Promise((resolve) => setTimeout(resolve, 800))}
    />
  );
}
