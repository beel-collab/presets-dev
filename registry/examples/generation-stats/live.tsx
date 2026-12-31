"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { GenerationStats } from "@/components/presets/generation-stats";
import { Message } from "@/components/presets/message";

const words = "The upload fails because the photo is larger than your limit of 4 MB. Make it smaller in the browser before you send it. Then the limit can stay as it is.".split(" ");

interface Answer {
  startedAt: number;
  firstAt?: number;
  endedAt?: number;
  count: number;
}

export default function GenerationStatsLive() {
  const [answer, setAnswer] = useState<Answer>({ startedAt: 0, firstAt: 900, endedAt: 3100, count: words.length });
  const { count, endedAt, ...times } = answer;

  // Stands in for the stream of your server.
  useEffect(() => {
    if (endedAt !== undefined) return;
    const timer = setTimeout(
      () => setAnswer((now) => ({ ...now, count: now.count + 1, firstAt: now.firstAt ?? Date.now(), endedAt: now.count + 1 === words.length ? Date.now() : undefined })),
      count === 0 ? 900 : 70,
    );
    return () => clearTimeout(timer);
  }, [count, endedAt]);

  return (
    <div className="flex min-h-64 w-full max-w-xl flex-col items-start gap-4">
      <div className="w-full">
        <Message from="ai" status={endedAt !== undefined ? "done" : count ? "streaming" : "thinking"} text={words.slice(0, count).join(" ")} />
        <GenerationStats {...times} endedAt={endedAt} written={count * 2} cost={endedAt === undefined ? undefined : 0.0031} />
      </div>
      <Button variant="secondary" size="sm" disabled={endedAt === undefined} focusableWhenDisabled onClick={() => setAnswer({ startedAt: Date.now(), count: 0 })}>
        Answer again
      </Button>
    </div>
  );
}
