"use client";

import { TimeAgo } from "@/components/presets/time-ago";
import { minutes, useOpened } from "./sample";

const drafts = [
  { title: "How to look after an oiled table", at: -45 },
  { title: "Opening hours over the holidays", at: -5 * 24 * 60 },
  { title: "Moving the workshop to Lindenhof", at: -400 * 24 * 60 },
];

export default function TimeAgoLink() {
  const opened = useOpened();

  return (
    <ul className="grid w-full max-w-sm gap-1">
      {drafts.map((draft) => (
        <li key={draft.title}>
          <a href="#draft" className="block rounded-lg px-3 py-2.5 outline-ring transition-colors hover:bg-accent focus-visible:outline-2">
            <span className="block truncate text-sm font-medium">{draft.title}</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">Changed {opened && <TimeAgo date={opened + minutes(draft.at)} tip={false} />}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
