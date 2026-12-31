"use client";

import { useRef, useState } from "react";
import { PullToRefresh } from "@/components/presets/pull-to-refresh";

const meetings = [
  { name: "Team standup", starts: "10:15", place: "Room 2" },
  { name: "Design review", starts: "10:40", place: "Room 1" },
  { name: "Call with Fjord Bank", starts: "11:05", place: "Online" },
  { name: "Plan the release", starts: "11:45", place: "Room 2" },
];

export default function PullToRefreshFailure() {
  const tries = useRef(0);
  const [updated, setUpdated] = useState("Updated at 9:58");

  return (
    <PullToRefresh
      title="Next meetings"
      updated={updated}
      className="h-80 max-w-md"
      labels={{ error: "No connection. These times are from 9:58." }}
      onRefresh={async () => {
        // Stands in for your server. The first try fails.
        await new Promise((resolve) => setTimeout(resolve, 700));
        if (tries.current++ === 0) throw new Error("No connection");
        setUpdated("Updated just now");
        return "Nothing has changed";
      }}
    >
      <ul className="divide-y px-4 text-sm">
        {meetings.map(({ name, starts, place }) => (
          <li key={starts} className="flex items-baseline justify-between gap-4 py-3.5">
            <span className="text-lg leading-6 font-semibold tabular-nums">{starts}</span>
            <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
            <span className="text-muted-foreground">{place}</span>
          </li>
        ))}
      </ul>
    </PullToRefresh>
  );
}
