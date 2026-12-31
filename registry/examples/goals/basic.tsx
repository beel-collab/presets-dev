"use client";

import { Goals } from "@/components/presets/goals";
import type { Goal } from "@/components/presets/goals-math";

// Sample content: the winter goals of a team that builds a platform.
const winter = { starts: "2026-10-01", ends: "2027-01-31" };
const goals: Goal[] = [
  {
    id: "move", name: "Move 120 apps to the new build system", owner: "Owen Adams", ...winter, from: 0, to: 120, unit: "apps",
    updates: [
      { id: "r1", date: "2026-10-18", value: 21, by: "Owen Adams" },
      { id: "r2", date: "2026-11-05", value: 43, note: "Claude Code moved the small apps in two days.", by: "Owen Adams" },
      { id: "r3", date: "2026-11-27", value: 66, by: "Paige Nash" },
      { id: "r4", date: "2026-12-18", value: 92, note: "All apps of the web team are done.", by: "Owen Adams" },
    ],
  },
  {
    id: "wait", name: "Finish a build within 5 minutes", owner: "Paige Nash", ...winter, from: 12, to: 5, unit: "min",
    updates: [
      { id: "w1", date: "2026-10-30", value: 11, by: "Paige Nash" },
      { id: "w2", date: "2026-11-20", value: 10, note: "The cache broke for large projects.", by: "Paige Nash" },
      { id: "w3", date: "2026-12-14", value: 8.5, note: "We now keep the packages between two builds.", by: "Paige Nash" },
    ],
  },
  {
    id: "money", name: "Grow the monthly income by $6,500", owner: "Lena Hoff", ...winter, from: 0, to: 6500, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
    updates: [
      { id: "m1", date: "2026-11-02", value: 2100, by: "Lena Hoff" },
      { id: "m2", date: "2026-12-06", value: 6820, note: "Fjord Bank took more seats than we hoped.", by: "Lena Hoff" },
    ],
  },
  {
    id: "talk", name: "Talk to 8 teams about the new editor", owner: "Sam Ortiz", ...winter, from: 0, to: 8, unit: "teams",
    updates: [
      { id: "t1", date: "2026-10-22", value: 1, by: "Sam Ortiz" },
      { id: "t2", date: "2026-12-10", value: 5, note: "Three more want a date in January.", by: "Sam Ortiz" },
    ],
  },
];

// Stands in for your server.
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 700));

export default function GoalsBasic() {
  return <Goals title="Winter goals" goals={goals} today="2026-12-23" onUpdate={wait} onUndo={wait} />;
}
