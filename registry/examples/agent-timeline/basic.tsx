"use client";

import { useEffect, useState } from "react";
import { AgentTimeline, type TimelineSpan } from "@/components/presets/agent-timeline";

const second = 1000;
const end = 92 * second;
const retry = 7 * second;

export default function AgentTimelineBasic() {
  // How long ago the agent that failed was started again. In a real app, leave out `now` and use Date.now() for all times.
  const [since, setSince] = useState<number>();
  const isRunning = since !== undefined && since < retry;

  useEffect(() => {
    if (!isRunning) return;
    const start = Date.now() - since;
    const timer = setTimeout(() => setSince(Math.min(Date.now() - start + 250, retry)), 250);
    return () => clearTimeout(timer);
  }, [isRunning, since]);

  const failed: TimelineSpan = { state: "failed", label: "Could not sign in", startedAt: 11 * second, endedAt: 19 * second };
  const secondTry: TimelineSpan = isRunning ? { state: "running", label: "Signed in, taking pictures", startedAt: end } : { state: "running", label: "Took 14 pictures", startedAt: end, endedAt: end + retry };

  return (
    <AgentTimeline
      title="Release 4.2"
      now={end + (since ?? 0)}
      onRunAgain={() => setSince(0)}
      agents={[
        {
          id: "lead",
          name: "Lead",
          spans: [
            { state: "running", label: "Split up the work", startedAt: 0, endedAt: 9 * second },
            { state: "waiting", label: "Waited for the others", startedAt: 9 * second, endedAt: 68 * second },
            { state: "running", label: "Wrote the release notes", startedAt: 68 * second, endedAt: 92 * second },
          ],
        },
        {
          id: "database",
          name: "Database",
          startedBy: "lead",
          spans: [
            { state: "running", label: "Read the 3 new migrations", startedAt: 9 * second, endedAt: 27 * second },
            { state: "asking", label: "Asked to run them on staging", startedAt: 27 * second, endedAt: 41 * second },
            { state: "failed", label: "Lost the connection", startedAt: 41 * second, endedAt: 46 * second },
            { state: "running", label: "Ran them on the second try", startedAt: 46 * second, endedAt: 58 * second },
          ],
        },
        {
          id: "docs",
          name: "Docs",
          startedBy: "lead",
          spans: [
            { state: "running", label: "Wrote the new help pages", startedAt: 10 * second, endedAt: 33 * second },
            { state: "waiting", label: "Waited for 2 translations", startedAt: 33 * second, endedAt: 61 * second },
            { state: "running", label: "Checked both", startedAt: 61 * second, endedAt: 68 * second },
          ],
        },
        { id: "german", name: "German", startedBy: "docs", spans: [{ state: "running", label: "Translated 6 pages", startedAt: 33 * second, endedAt: 52 * second }] },
        { id: "french", name: "French", startedBy: "docs", spans: [{ state: "running", label: "Translated 6 pages", startedAt: 34 * second, endedAt: 61 * second }] },
        {
          id: "screenshots",
          name: "Screenshots",
          startedBy: "lead",
          spans: since === undefined ? [failed] : [failed, secondTry],
        },
      ]}
    />
  );
}
