"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { type ToolCallData, ToolCallGroup } from "@/components/presets/tool-call";
import { AppLogo } from "@/registry/examples/logos/app-logo";

// Stands in for your server. In a real app, your agent tells you when each call starts and ends.
const run = [
  { app: "sentry", doing: "Reading the slow requests", did: "Read 1,240 slow requests", detail: "since Thursday", time: 1600, input: { page: "/checkout", since: "Thursday" }, output: "2.1 of 2.6 seconds are spent on looking up the tax rate." },
  { app: "github", doing: "Searching the code", did: "Found where it happens", detail: "lib/tax/rate.ts", time: 1900, input: { repository: "presets/web", search: "getTaxRate" }, output: "Called on every page of the checkout, 4 times in all." },
  { app: "linear", doing: "Writing an issue", did: "Wrote issue PRE-311", time: 1400, input: { title: "Keep the tax rate for one hour", project: "Release 4.12" }, output: { issue: "PRE-311", assigned_to: "Owen Adams" } },
] as const;

export default function ToolCallWorking() {
  const [step, setStep] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const finished = step === run.length;

  useEffect(() => {
    if (finished) return;
    const begin = setTimeout(() => setTimes((before) => [...before.slice(0, step), Date.now()]));
    const end = setTimeout(() => {
      setTimes((before) => [...before, Date.now()]);
      setStep(step + 1);
    }, run[step].time);
    return () => {
      clearTimeout(begin);
      clearTimeout(end);
    };
  }, [step, finished]);

  const calls = run.slice(0, step + 1).map(({ app, doing, did, input, output, ...more }, index): ToolCallData => {
    const done = index < step;
    return {
      id: did,
      label: done ? did : doing,
      icon: <AppLogo app={app} />,
      detail: "detail" in more ? more.detail : undefined,
      status: done ? "done" : "running",
      startedAt: times[index],
      endedAt: done ? times[index + 1] : undefined,
      input,
      output: done ? output : undefined,
    };
  });

  return (
    <div className="grid w-full max-w-md gap-4 text-sm">
      <p className="ms-auto w-fit rounded-lg bg-secondary px-3.5 py-2">Why is the checkout slow since Thursday?</p>
      <div className="min-h-44">
        <ToolCallGroup calls={calls} label="Found out why it is slow" />
        {finished && (
          <div className="mt-2 transition-opacity duration-500 motion-reduce:transition-none starting:opacity-0">
            <p className="leading-6">
              Since version 4.12, each page of the checkout looks up the tax rate again. That takes 2.1 of the 2.6 seconds. Owen has the issue now.
            </p>
            <Button variant="secondary" size="sm" className="mt-4" onClick={() => setStep(0)}>
              Run it again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
