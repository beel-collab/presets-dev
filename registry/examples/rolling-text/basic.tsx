"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { RollingText } from "@/components/presets/rolling-text";
import { cn } from "@/lib/utils";

const updates = [
  { time: "14:05", checks: "38 of 52", status: "On time" },
  { time: "14:12", checks: "38 of 52", status: "7 min late" },
  { time: "14:12", checks: "47 of 52", status: "7 min late" },
  { time: "14:09", checks: "52 of 52", status: "Going live" },
];

export default function RollingTextBasic() {
  // Replace with the newest message from your server.
  const [at, setAt] = useState(0);
  const { time, checks, status } = updates[at % updates.length];

  return (
    <div className="w-full max-w-sm rounded-2xl border border-transparent bg-card p-5 shadow-(--shadow-box)">
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted-foreground">Version 4.2 goes live at</p>
        <Button variant="secondary" size="sm" onClick={() => setAt(at + 1)}>
          Update
        </Button>
      </div>
      <p className="-ms-1 mt-2 text-6xl font-semibold tracking-tight">
        <RollingText>{time}</RollingText>
      </p>
      <dl className="mt-6 grid grid-cols-2 border-t pt-4">
        <div>
          <dt className="text-sm text-muted-foreground">Tests done</dt>
          <dd className="mt-0.5 text-xl font-medium">
            <RollingText>{checks}</RollingText>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Status</dt>
          <dd className={cn("mt-0.5 text-xl font-medium", status === "7 min late" ? "text-orange-ink" : "text-green-ink")}>
            <RollingText>{status}</RollingText>
          </dd>
        </div>
      </dl>
    </div>
  );
}
