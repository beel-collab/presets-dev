"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Timeline, type TimelineEvent } from "@/components/presets/timeline";

const next = ["Order packed", "Label printed", "Picked up by the driver", "Arrived at the sorting center", "Out for delivery", "Delivered"];

export default function TimelineLive() {
  const [events, setEvents] = useState<TimelineEvent[]>([
    { id: "paid", at: "2026-05-12T14:20:00Z", title: "Payment received" },
    { id: "placed", at: "2026-05-12T14:18:00Z", title: "Order placed" },
  ]);
  const title = next[events.length - 2];

  return (
    <div className="w-full max-w-sm">
      <Button
        variant="secondary"
        size="sm"
        disabled={!title}
        focusableWhenDisabled
        onClick={() => setEvents([{ id: title, at: Date.now(), title }, ...events])}
      >
        Next step
      </Button>
      <Timeline events={events} className="mt-6 min-h-72" />
    </div>
  );
}
