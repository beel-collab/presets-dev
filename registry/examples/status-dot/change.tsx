"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { type Status, StatusDot } from "@/components/presets/status-dot";

export default function StatusDotChange() {
  const [status, setStatus] = useState<Status>("online");
  return (
    <div className="grid justify-items-center gap-8">
      <span className="relative">
        <Avatar name="Lena Hoff" className="size-16 text-lg" />
        {/* The edge in the color of the page keeps the dot apart from the picture. */}
        <StatusDot hideLabel status={status} className="absolute -right-0.5 -bottom-0.5 rounded-full bg-background p-1 [&_svg]:size-4" />
      </span>
      <div role="group" aria-label="Your status" className="flex flex-wrap justify-center gap-1">
        {(["online", "away", "busy", "offline", "working"] as const).map((option) => (
          <Button key={option} variant={option === status ? "secondary" : "ghost"} size="sm" aria-pressed={option === status} onClick={() => setStatus(option)} className="capitalize">
            {option}
          </Button>
        ))}
      </div>
    </div>
  );
}
