"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Input, type InputProps } from "@/components/presets/input";
import { cn } from "@/lib/utils";

/** An Input for passwords, with a button that shows what was typed. */
export function PasswordField({ className, disabled, ...props }: Omit<InputProps, "type">) {
  const [visible, setVisible] = useState(false);

  return (
    <div data-slot="password-field" className={cn("relative w-full", className)}>
      <Input
        autoCapitalize="none"
        spellCheck={false}
        {...props}
        type={visible ? "text" : "password"}
        disabled={disabled}
        className="pr-10"
      />
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-1 right-1 size-7 text-muted-foreground"
        aria-label="Show password"
        aria-pressed={visible}
        disabled={disabled}
        onClick={() => setVisible(!visible)}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
          {visible && <path d="m3 3 18 18" />}
        </svg>
      </Button>
    </div>
  );
}
