"use client";

import { useEffect, useRef, useState } from "react";
import { AgentTimeline, type TimelineAgent } from "@/components/presets/agent-timeline";
import { Button } from "@/components/presets/button";

/** A made-up run. In a real app, add a span when an agent starts something, and set its end when it stops. */
function getAgents(start: number, age: number): TimelineAgent[] {
  const plan: TimelineAgent[] = [
    {
      id: "lead",
      name: "Lead",
      spans: [
        { state: "running", label: "The question", startedAt: 0, endedAt: 2 },
        { state: "waiting", label: "The other 3 agents", startedAt: 2, endedAt: 14 },
        { state: "running", label: "The answer", startedAt: 14, endedAt: 20 },
      ],
    },
    { id: "a", name: "Traces", startedBy: "lead", spans: [{ state: "running", label: "1,200 slow requests", startedAt: 2, endedAt: 11 }] },
    { id: "b", name: "Commits", startedBy: "lead", spans: [{ state: "running", label: "Everything since Monday", startedAt: 2.5, endedAt: 7 }] },
    { id: "c", name: "Queries", startedBy: "lead", spans: [{ state: "running", label: "The 40 slowest queries", startedAt: 4, endedAt: 14 }] },
  ];
  return plan
    .map((agent) => ({
      ...agent,
      spans: agent.spans
        .filter(({ startedAt }) => startedAt <= age)
        .map((span) => ({ ...span, startedAt: start + span.startedAt * 1000, endedAt: span.endedAt! <= age ? start + span.endedAt! * 1000 : undefined })),
    }))
    .filter(({ spans }) => spans.length > 0);
}

export default function AgentTimelineLive() {
  const [start, setStart] = useState<number>();
  const [age, setAge] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const running = start !== undefined && age < 20;

  // It plays once when it comes into view.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setStart(Date.now());
      },
      { threshold: 0.6 },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setAge((Date.now() - start) / 1000), 500);
    return () => clearInterval(timer);
  }, [running, start]);

  return (
    <div ref={root} className="grid w-full max-w-2xl gap-4">
      <AgentTimeline title="Why is the checkout slow?" agents={start === undefined ? [] : getAgents(start, age)} />
      <Button
        size="sm"
        variant="outline"
        className="justify-self-center"
        disabled={running || start === undefined}
        focusableWhenDisabled
        onClick={() => {
          setAge(0);
          setStart(Date.now());
        }}
      >
        Replay
      </Button>
    </div>
  );
}
