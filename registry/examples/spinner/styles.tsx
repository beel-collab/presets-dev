"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Spinner } from "@/components/presets/spinner";

export default function SpinnerStyles() {
  const [status, setStatus] = useState<"working" | "done" | "error">("working");
  return (
    <div className="grid justify-items-center gap-10">
      <div className="flex gap-12">
        {(["ring", "dots", "bars"] as const).map((variant) => (
          <Spinner key={variant} variant={variant} status={status} className="size-9" />
        ))}
      </div>
      <div role="group" aria-label="Status" className="flex gap-1">
        {(["working", "done", "error"] as const).map((option) => (
          <Button key={option} variant={option === status ? "secondary" : "ghost"} size="sm" aria-pressed={option === status} onClick={() => setStatus(option)} className="capitalize">
            {option}
          </Button>
        ))}
      </div>
    </div>
  );
}
