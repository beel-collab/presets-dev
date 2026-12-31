"use client";

import { useState } from "react";
import { ActivityRings } from "@/components/presets/activity-rings";
import { Card, CardTitle } from "@/components/presets/card";

const goals = [
  { label: "Focus", goal: 3, format: { style: "unit", unit: "hour" } },
  { label: "Reviews", goal: 4, unit: "reviews", one: "review" },
  { label: "Walk", goal: 6000, unit: "steps", one: "step" },
] as const;

const week = [
  { label: "Mon", values: [3.5, 4, 5120] },
  { label: "Tue", values: [1.5, 3, 4130] },
  { label: "Wed", values: [4, 5, 6240] },
  { label: "Thu", values: [2.5, 6, 6810] },
  { label: "Fri", values: [2, 2, 6420] },
  { label: "Sat" },
  { label: "Sun" },
];
const names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Today"];

export default function ActivityRingsBasic() {
  const [day, setDay] = useState(4);

  return (
    <Card className="w-full max-w-xl">
      <CardTitle className="text-lg">{names[day]}</CardTitle>
      <ActivityRings label={`Goals for ${names[day]}`} goals={[...goals]} days={week} day={day} onDayChange={setDay} />
    </Card>
  );
}
