"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { CommandMenu, type CommandGroup } from "@/components/presets/command-menu";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";
import { Input } from "@/components/presets/input";
import { Kbd } from "@/components/presets/kbd";

export default function CommandMenuBasic() {
  const [theme, setTheme] = useState("System");
  const [last, setLast] = useState("");
  const [renaming, setRenaming] = useState(false);

  // Sample content. Replace it with your own commands, and do the work in onSelect.
  const groups: CommandGroup[] = [
    {
      title: "Actions",
      items: [
        { id: "new-issue", title: "Create issue", icon: <Icon path="M12 5v14M5 12h14" />, shortcut: "c", keywords: "add new bug task", onSelect: () => setLast("Create issue") },
        { id: "invite", title: "Invite people", icon: <Icon path="M15 20a6 6 0 0 0-12 0M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10-3v6m-3-3h6" />, keywords: "member team add", onSelect: () => setLast("Invite people") },
        { id: "rename", title: "Rename project", icon: <Icon path="M4 20h4L19 9l-4-4L4 16v4Z" />, onSelect: () => setRenaming(true) },
        { id: "copy", title: "Copy page link", icon: <Icon path="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1m2 4a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />, shortcut: "mod+shift+c", keywords: "url share", onSelect: () => setLast("Copy page link") },
      ],
    },
    {
      title: "Go to",
      items: [
        { id: "inbox", title: "Inbox", icon: <Icon path="M4 13h4l2 3h4l2-3h4M4 13l3-8h10l3 8v6H4v-6Z" />, shortcut: "g i", keywords: "notifications", onSelect: () => setLast("Inbox") },
        { id: "issues", title: "My issues", icon: <Icon path="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-4-9 3 3 5-6" />, shortcut: "g m", onSelect: () => setLast("My issues") },
        { id: "settings", title: "Settings", icon: <Icon path="M4 7h9m5 0h2M4 17h2m5 0h9M13 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0ZM6 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0Z" />, shortcut: "g s", keywords: "preferences account", onSelect: () => setLast("Settings") },
      ],
    },
    {
      title: "Display",
      items: [
        {
          id: "theme",
          title: "Change theme",
          icon: <Icon path="M12 21a9 9 0 1 0 0-18m0 18V3m0 18a9 9 0 0 1 0-18" />,
          keywords: "appearance color mode",
          groups: [
            {
              items: ["Light", "Dark", "System"].map((name) => ({
                id: `theme-${name}`,
                title: name,
                checked: theme === name,
                onSelect: () => {
                  setTheme(name);
                  setLast(`Theme: ${name}`);
                },
              })),
            },
          ],
        },
      ],
    },
  ];

  return (
    <div className="flex flex-col items-center gap-4">
      <CommandMenu
        groups={groups}
        trigger={
          <Button variant="secondary" className="w-64 justify-between pr-2 font-normal text-muted-foreground *:first:w-full">
            Search <Kbd keys="mod+k" className="ml-auto" />
          </Button>
        }
      />
      <p role="status" className="h-5 text-sm text-muted-foreground">
        {last}
      </p>
      <Dialog open={renaming} onOpenChange={setRenaming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
          </DialogHeader>
          <Input aria-label="Name" defaultValue="Spring launch" />
          <DialogFooter>
            <DialogClose render={<Button />}>Save name</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
