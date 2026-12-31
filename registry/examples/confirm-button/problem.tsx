"use client";

import { useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { ConfirmButton } from "@/components/presets/confirm-button";
import { cn } from "@/lib/utils";

export default function ConfirmButtonProblem() {
  const tries = useRef(0);
  const [removed, setRemoved] = useState(false);

  async function remove() {
    await new Promise((resolve) => setTimeout(resolve, 900));
    tries.current += 1;
    if (tries.current === 1) throw new Error("No connection");
    setRemoved(true);
  }

  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-3">
      <Avatar name="Sam Ortiz" />
      <p className={cn("min-w-0 flex-1 truncate text-sm font-medium", removed && "text-muted-foreground line-through")}>Sam Ortiz</p>
      <Button variant="secondary" size="sm" className={cn(removed && "invisible")}>
        Message
      </Button>
      <ConfirmButton
        action="Remove"
        done="Removed"
        problem="Not removed"
        aria-label="Remove Sam Ortiz"
        variant="ghost"
        size="icon"
        className="size-8"
        onConfirm={remove}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
        </svg>
      </ConfirmButton>
    </div>
  );
}
