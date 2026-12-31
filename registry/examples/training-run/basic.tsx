"use client";

import { useState } from "react";
import { TrainingRun, type TrainingRunData } from "@/components/presets/training-run";
import { running } from "./sample";

const wait = () => new Promise((resolve) => setTimeout(resolve, 800));

export default function TrainingRunBasic() {
  const [run, setRun] = useState(running);

  // Stands in for your server.
  async function to(state: TrainingRunData["state"]) {
    await wait();
    setRun({ ...run, state });
  }
  return <TrainingRun run={run} onStop={() => to("stopped")} onContinue={() => to("running")} onUse={wait} />;
}
