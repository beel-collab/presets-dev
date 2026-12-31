"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { Progress } from "@/components/presets/progress";

const size = 182;

export default function ProgressBasic() {
  const [sent, setSent] = useState(118);
  const [running, setRunning] = useState(false);
  const done = sent >= size;

  // Sample upload. Replace it with the progress of your own request.
  useEffect(() => {
    if (!running || done) return;
    const timer = setTimeout(() => setSent((now) => Math.min(now + 4 + (now % 9), size)), 350);
    return () => clearTimeout(timer);
  }, [running, done, sent]);

  const left = Math.ceil((size - sent) / 16);
  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <div className="flex h-8 items-center justify-between gap-4">
        <h3 className="font-medium">Files for Lena Hoff</h3>
        {done && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSent(0);
              setRunning(true);
            }}
          >
            Upload again
          </Button>
        )}
      </div>
      <div className="mt-5 grid gap-5">
        <Progress label="Floor plans.pdf" value={100} />
        <Progress
          label="Site visit, west wing.mov"
          value={sent}
          max={size}
          valueText={`${sent} of ${size} MB`}
          description={
            <span className="flex items-center justify-between gap-4">
              {running ? `About ${left} ${left === 1 ? "second" : "seconds"} left` : "Paused"}
              <Button variant="secondary" size="sm" onClick={() => setRunning(!running)}>
                {running ? "Pause" : "Continue"}
              </Button>
            </span>
          }
        />
        <Progress label="Survey.zip" value={38} error="The connection was lost. We try again when you are online." />
      </div>
    </div>
  );
}
