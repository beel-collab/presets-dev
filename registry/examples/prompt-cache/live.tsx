"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { PromptCache, type PromptCacheRequest } from "@/components/presets/prompt-cache";

const files = 22_000;

/** The next question sends everything from before again, and all of it is still in the cache. */
function ask(before: PromptCacheRequest[]): PromptCacheRequest {
  const chat = 400 + before.length * 1_600;
  const cached = before.length ? files + chat - 1_600 : 0;
  return {
    id: String(before.length),
    name: `Question ${before.length + 1}`,
    parts: [
      { name: "Files", tokens: files },
      { name: "Chat", tokens: chat },
    ],
    cached,
    stored: files + chat - cached,
  };
}

export default function PromptCacheLive() {
  const [requests, setRequests] = useState<PromptCacheRequest[]>(() => [ask([])]);

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-6">
      <PromptCache requests={requests} price={{ read: 3, cached: 0.3, stored: 3.75 }} />
      <Button variant="secondary" disabled={requests.length > 5} onClick={() => setRequests((before) => [...before, ask(before)])}>
        Ask another question
      </Button>
    </div>
  );
}
