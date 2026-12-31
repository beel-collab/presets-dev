import { useEffect, useState } from "react";
import type { LivePerson } from "@/components/presets/live-cursors";

// Sample content: two people and an agent write down why the API was slow. The pointers rest in the space under a text, so all of it can be read.
const paige: LivePerson = { id: "paige", name: "Paige Nash", point: { on: "what", x: 0.62, y: 1 } };
const owen: LivePerson = { id: "owen", name: "Owen Adams", selection: { on: "numbers", from: 16, to: 31 } };
const claude: LivePerson = { id: "claude", name: "Claude", agent: true, doing: "checks the times", point: { on: "date", x: 0.3, y: 1 } };

/** What the others do, one step after the other. */
const steps: LivePerson[][] = [
  [paige, owen, claude],
  [{ ...paige, point: { on: "what", x: 0.75, y: 1 } }, owen, claude],
  [{ ...paige, point: { on: "numbers", x: 0.55, y: 1 } }, owen, { ...claude, doing: "reads the logs", point: { on: "change", x: 0.45, y: 1 } }],
  [{ ...paige, point: { on: "numbers", x: 0.7, y: 1 } }, { ...owen, selection: null, point: { on: "why", x: 0.5, y: 1 } }, { ...claude, doing: "reads the logs", point: { on: "change", x: 0.55, y: 1 } }],
  [{ ...paige, point: { on: "why", x: 0.75, y: 1 } }, { ...owen, selection: { on: "why", from: 21, to: 50 } }, { ...claude, doing: "makes a list", point: { on: "todo", x: 0.2, y: 1 } }],
  [{ ...paige, point: { on: "why", x: 0.6, y: 1 } }, { ...owen, selection: { on: "why", from: 21, to: 50 } }, { ...claude, doing: "makes a list", point: { on: "todo", x: 0.45, y: 1 } }],
];

/** Stands in for your server, which tells you where the others are. It plays the steps once. */
export function useSamplePeople() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (step === steps.length - 1) return;
    const timer = setTimeout(() => setStep(step + 1), step === 0 ? 2500 : 1900);
    return () => clearTimeout(timer);
  }, [step]);
  return steps[step];
}
