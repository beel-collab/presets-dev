"use client";

import { useEffect, useState } from "react";
import { HoverCard, HoverCardTrigger } from "@/components/presets/hover-card";

const issues = [
  { id: "ACM-214", title: "Cart is empty after signing in" },
  { id: "ACM-209", title: "Total jumps while the page loads" },
  { id: "ACM-198", title: "Receipt shows the old address" },
];

export default function HoverCardLoading() {
  return (
    <HoverCard side="right" align="start" className="w-64">
      <ul className="w-full max-w-xs divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
        {issues.map(({ id, title }) => (
          <li key={id}>
            <HoverCardTrigger href={`#${id}`} className="block px-4 py-3 font-normal no-underline hover:underline focus-visible:-outline-offset-2" card={<Issue key={id} id={id} />}>
              {title}
            </HoverCardTrigger>
          </li>
        ))}
      </ul>
    </HoverCard>
  );
}

/** It starts to load when its card opens. Keep loaded items if people come back to them often. */
function Issue({ id }: { id: string }) {
  const [text, setText] = useState<string>();

  useEffect(() => {
    // Replace this with a request to your server.
    const timer = setTimeout(() => setText("Seen twice on phones this week. Lena can show it to you on hers."), 700);
    return () => clearTimeout(timer);
  }, [id]);

  return (
    <div aria-busy={!text}>
      <p className="text-xs text-muted-foreground tabular-nums">{id}</p>
      {/* As tall as the text, so the card does not jump. */}
      <div className="mt-1.5 min-h-10">
        {text ?? (
          <>
            <span className="sr-only">Loading</span>
            <span className="block space-y-2 pt-1.5 *:block *:h-2.5 *:animate-pulse *:rounded-sm *:bg-muted motion-reduce:*:animate-none">
              <span />
              <span className="w-2/3" />
            </span>
          </>
        )}
      </div>
    </div>
  );
}
