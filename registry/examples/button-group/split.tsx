"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ButtonGroup } from "@/components/presets/button-group";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";

export default function ButtonGroupSplit() {
  const [result, setResult] = useState("Not sent yet");

  return (
    <div className="w-full max-w-sm rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 text-sm">
      <div className="flex justify-between gap-4 font-medium">
        <p>Invoice 1042</p>
        <p className="tabular-nums">$2,400.00</p>
      </div>
      <p className="mt-1 text-muted-foreground">To Lena Hoff, due September 30</p>
      <div className="mt-6 flex items-center justify-between gap-4">
        <p role="status" className="text-muted-foreground">
          {result}
        </p>
        <ButtonGroup aria-label="Send the invoice">
          <Button onClick={() => setResult("Sent")}>Send now</Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button size="icon" className="w-8" aria-label="More ways to send" />}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setResult("Sends tomorrow at 9:00")}>Send tomorrow at 9:00</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setResult("Sends Monday at 9:00")}>Send Monday at 9:00</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setResult("Marked as sent")}>Mark as sent</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      </div>
    </div>
  );
}
