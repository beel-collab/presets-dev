"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { Markdown } from "@/components/presets/markdown";

const answer = `Yes, and it is a small change. Your export runs **once a night**, so two people who save at the same time never clash.

## What changes

1. Read the time zone from the workspace, not from the server.
2. Skip days that were already sent.
3. Keep the old file for a week, in case someone needs it.

\`\`\`ts
function nextRun(zone, hour = 2) {
  const now = zonedNow(zone);
  const run = now.with({ hour });
  if (run > now) return run;
  return run.add({ days: 1 });
}
\`\`\`

| Team | Time zone | Next export |
| :--- | :--- | ---: |
| Berlin | \`Europe/Berlin\` | 02:00 |
| Chicago | \`America/Chicago\` | 09:00 |
| Seoul | \`Asia/Seoul\` | 18:00 |

> The hours on the right are in your own time.

Run it on one workspace first. The [guide to time zones](https://example.com/time-zones) lists the odd ones.`;

export default function MarkdownBasic() {
  const [length, setLength] = useState(answer.length);
  const streaming = length < answer.length;

  // A fake stream. Replace it with the text your server sends.
  useEffect(() => {
    if (!streaming) return;
    const timer = setTimeout(() => setLength(length + 5), 24);
    return () => clearTimeout(timer);
  }, [streaming, length]);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <div className="sm:min-h-[40rem]">
        <Markdown text={answer.slice(0, length)} streaming={streaming} />
      </div>
      <Button variant="secondary" size="sm" className="self-start" onClick={() => setLength(streaming ? answer.length : 0)}>
        {streaming ? "Show all of it" : "Watch it arrive"}
      </Button>
    </div>
  );
}
