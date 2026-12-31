"use client";

import { useState } from "react";
import { CostCalculator } from "@/components/presets/cost-calculator";
import { SegmentedControl } from "@/components/presets/segmented-control";

const models = [
  { id: "small", name: "Presets Small", goodAt: "Short answers, sorting and tagging", price: { read: 0.25, write: 1.25, cached: 0.03 } },
  { id: "medium", name: "Presets Medium", goodAt: "Everyday questions and writing", price: { read: 2, write: 10, cached: 0.2 } },
  { id: "open", name: "Presets Open", goodAt: "Runs on your own server", price: { read: 2.8, write: 8.4 } },
  { id: "large", name: "Presets Large", goodAt: "Hard problems, long plans and code", price: { read: 6, write: 30, cached: 0.6 } },
];

const states = [
  { value: "ready", label: "Prices" },
  { value: "loading", label: "Loading" },
  { value: "empty", label: "Empty" },
  { value: "failed", label: "Failed" },
];

export default function CostCalculatorBasic() {
  const [state, setState] = useState("ready");
  return (
    <div className="grid w-full justify-items-center gap-5">
      <CostCalculator
        models={state === "loading" ? undefined : state === "empty" ? [] : models}
        failed={state === "failed"}
        onRetry={() => setState("ready")}
        defaultModel="medium"
        defaultUse={{ people: 400, messages: 6, question: 30, answer: 120, reads: 1500 }}
      >
        Made-up prices, for the example.
      </CostCalculator>
      <SegmentedControl aria-label="What the calculator shows" options={states} value={state} onValueChange={setState} />
    </div>
  );
}
