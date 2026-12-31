"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { Spinner } from "@/components/presets/spinner";

const steps = ["Build the pages", "Upload 48 photos", "Check every link"];

export default function SpinnerBasic() {
  const [now, setNow] = useState(1);

  // Stands in for your server, which says when a step is done.
  useEffect(() => {
    if (now === steps.length) return;
    const timer = setTimeout(() => setNow(now + 1), 5000);
    return () => clearTimeout(timer);
  }, [now]);

  const done = now === steps.length;
  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-4 pt-4 pb-1">
      <div className="flex h-9 items-center justify-between gap-4">
        <h3 className="font-semibold">{done ? "Your site is online" : "Putting your site online"}</h3>
        {done && (
          <Button variant="secondary" size="sm" onClick={() => setNow(0)}>
            Again
          </Button>
        )}
      </div>
      <ol className="mt-2 text-sm">
        {steps.map((step, index) => (
          <li key={step} className="flex items-center gap-3 border-t py-3.5">
            {/* Idle shows nothing, so a step that waits gets a pale ring. */}
            <span className={index > now ? "grid rounded-full inset-ring-2 inset-ring-foreground/15" : "grid"}>
              <Spinner status={index < now ? "done" : index === now ? "working" : "idle"} />
            </span>
            <span className={index > now ? "text-muted-foreground" : "font-medium"}>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
