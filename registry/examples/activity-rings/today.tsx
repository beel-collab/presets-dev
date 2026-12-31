"use client";

import { useState } from "react";
import { ActivityRings } from "@/components/presets/activity-rings";
import { Button } from "@/components/presets/button";

const goals = [
  { label: "Tickets", goal: 20, unit: "tickets" },
  { label: "Calls", goal: 15, format: { style: "unit", unit: "minute" } as const },
];

export default function ActivityRingsToday() {
  const [tickets, setTickets] = useState(15);

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <ActivityRings label="Support today" goals={goals} days={[{ label: "Today", values: [tickets, 15] }]} />
      <Button variant="secondary" className="self-center" onClick={() => setTickets(tickets + 5)}>
        Answer 5 more tickets
      </Button>
    </div>
  );
}
