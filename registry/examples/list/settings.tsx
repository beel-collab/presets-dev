"use client";

import type { ReactNode } from "react";
import { List, ListItem } from "@/components/presets/list";
import { Switch } from "@/components/presets/switch";
import { toast } from "@/components/presets/toast";

export default function ListSettings() {
  return (
    <List label="Settings" className="max-w-md">
      <ListItem href="#language" title="Language" start={<Icon path="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.5 12h17M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" className="bg-blue-soft text-blue-ink" />} end="English" />
      <ListItem
        title="Quiet hours"
        description="No messages from 10 PM to 7 AM"
        start={<Icon path="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" className="bg-purple-soft text-purple-ink" />}
        end={<Switch aria-label="Quiet hours" defaultChecked />}
      />
      <ListItem onClick={() => toast("Your data is on its way to you")} title="Get a copy of your data" description="We send it to lena@presets.example" start={<Icon path="M12 4v11M8 11l4 4 4-4M5 19.5h14" className="bg-green-soft text-green-ink" />} />
      <ListItem disabled onClick={() => {}} title="Move to another region" description="Ask the owner of your team" start={<Icon path="M12 21s6.5-6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15 12 21 12 21ZM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" className="bg-secondary" />} />
    </List>
  );
}

function Icon({ path, className }: { path: string; className: string }): ReactNode {
  return (
    <span className={`grid size-9 place-items-center rounded-lg ${className}`}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </span>
  );
}
