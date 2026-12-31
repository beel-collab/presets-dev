"use client";

import { useEffect, useRef, useState } from "react";
import { AgentStatus, type AgentStatusProps } from "@/components/presets/agent-status";
import { Button } from "@/components/presets/button";

// A made-up run. In a real app, your agent tells you what it does.
const run = ["Reading the failed test", "Fixing the date in checkout.ts", "Running all 148 tests"];

export default function AgentStatusBasic() {
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [step, setStep] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [times, setTimes] = useState<{ startedAt?: number; endedAt?: number }>({});

  // It plays once when it comes into view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setSeen(true);
      },
      { threshold: 0.6 },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || stopped || step >= run.length) return;
    const begin = setTimeout(() => setTimes((before) => (before.startedAt ? before : { startedAt: Date.now() })));
    const next = setTimeout(() => {
      if (step === run.length - 1) setTimes((before) => ({ ...before, endedAt: Date.now() }));
      setStep(step + 1);
    }, 2600);
    return () => {
      clearTimeout(begin);
      clearTimeout(next);
    };
  }, [seen, step, stopped]);

  function again() {
    setTimes({});
    setStopped(false);
    setStep(0);
  }

  let status: AgentStatusProps = { state: "running", label: run[step], onStop: () => setTimeout(() => setStopped(true), 600) };
  if (step === run.length) status = { state: "asking", label: "The fix is ready", action: { label: "Merge it", onClick: () => setStep(step + 1) } };
  if (step > run.length) status = { state: "done", label: "Fix merged" };
  if (stopped) status = { state: "skipped", label: "Stopped", startedAt: undefined };
  const over = stopped || step >= run.length;

  return (
    <div ref={root} className="grid w-full justify-items-center gap-6">
      <AgentStatus {...(!stopped && times)} {...status} />
      <Button size="sm" variant="outline" className={over ? undefined : "invisible"} onClick={again}>
        Replay
      </Button>
    </div>
  );
}
