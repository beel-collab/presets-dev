"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { ResizablePanel, ResizablePanels } from "@/components/presets/resizable-panels";
import { ScrollArea } from "@/components/presets/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { cn } from "@/lib/utils";

// Sample content. Replace it with your own.
const folders = ["Inbox", "Drafts", "Sent", "Archive"];
const messages = [
  { from: "Lena Hoff", subject: "New screens for the checkout", text: "The three screens are ready. The address now stays filled in when people come back. Can you look at the empty state before Thursday?\n\nTwo things are still open. The button for a voucher sits very low on small phones, and I am not sure about the words next to the total." },
  { from: "Owen Adams", subject: "Slow answers this morning", text: "It was the new connection pool. It is fixed, and I added an alert for next time." },
  { from: "Paige Nash", subject: "Dates for the spring launch", text: "I moved the launch to 14 January, so the holidays do not get in the way." },
  { from: "Sam Ortiz", subject: "Photos for the team page", text: "All eight portraits are in the folder. Two of them are still a bit dark." },
  { from: "Mia Castell", subject: "Questions from customers", text: "Most people asked how to change their address after they ordered. I wrote an answer that we can send to all of them." },
  { from: "Jonas Weber", subject: "Newsletter for January", text: "The first draft is ready to read. The part about the workshop still needs a photo." },
];

export default function ResizablePanelsApp() {
  const [folded, setFolded] = useState(false);
  const [folder, setFolder] = useState(folders[0]);
  const [open, setOpen] = useState(messages[0]);
  // With little room, people see the list or the message, not both.
  const [reading, setReading] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const back = useRef<HTMLButtonElement>(null);

  return (
    <div className="@container h-104 w-full max-w-3xl sm:h-92 overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
      <ResizablePanels className="@max-lg:*:data-[slot=resizable-line]:hidden">
        <ResizablePanel label="folders" defaultSize={160} minSize={120} maxSize={240} collapsible collapsed={folded} onCollapsedChange={setFolded} className="@max-lg:hidden">
          <ul className="space-y-0.5 p-2">
            {folders.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={name === folder || undefined}
                  onClick={() => setFolder(name)}
                  className="w-full cursor-pointer truncate rounded-md px-2.5 py-1.5 text-left text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 aria-current:bg-secondary aria-current:font-medium aria-current:text-foreground"
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </ResizablePanel>
        <ResizablePanel label="messages" defaultSize="36%" minSize="20%" maxSize="60%" className={cn("@max-lg:basis-full!", reading && "@max-lg:hidden")}>
          <ScrollArea className="h-full">
            {/* Without room for the folders, the name of the open one is a menu with all of them. */}
            <div className="px-2 pt-2 @lg:hidden">
              <Select value={folder} onValueChange={(next) => next && setFolder(next)}>
                <SelectTrigger aria-label="Folder" className="h-9 pointer-coarse:h-10 w-auto border-0 bg-transparent px-2.5 text-base font-semibold hover:not-data-disabled:bg-accent">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {folders.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <ul ref={list} className="space-y-0.5 p-2">
              {(folder === folders[0] ? messages : []).map((message) => (
                <li key={message.subject}>
                  <button
                    type="button"
                    aria-pressed={open === message}
                    onClick={() => {
                      flushSync(() => {
                        setOpen(message);
                        setReading(true);
                      });
                      back.current?.focus();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left outline-ring transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:-outline-offset-2 aria-pressed:bg-accent"
                  >
                    <Avatar name={message.from} size="sm" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{message.from}</span>
                      <span className="block truncate text-xs text-muted-foreground">{message.subject}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {folder !== folders[0] && <p className="px-4.5 text-muted-foreground">Nothing in {folder}.</p>}
          </ScrollArea>
        </ResizablePanel>
        <ResizablePanel minSize={120} className={cn("flex flex-col", !reading && "@max-lg:hidden")}>
          <div className="flex h-11 shrink-0 items-center gap-1 border-b px-2">
            <Button
              ref={back}
              variant="ghost"
              size="sm"
              className="@lg:hidden"
              onClick={() => {
                flushSync(() => setReading(false));
                list.current?.querySelector<HTMLElement>("[aria-pressed=true]")?.focus();
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m15 6-6 6 6 6" />
              </svg>
              {folder}
            </Button>
            <Button variant="ghost" size="icon" className="size-8 text-muted-foreground @max-lg:hidden" aria-label={folded ? "Show folders" : "Hide folders"} onClick={() => setFolded(!folded)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 5h16v14H4V5Zm5.5 0v14" />
              </svg>
            </Button>
            <Button variant="ghost" size="sm" className="ms-auto">
              Archive
            </Button>
            <Button variant="secondary" size="sm" className="me-1">
              Reply
            </Button>
          </div>
          <ScrollArea label="Message" className="flex-1">
            <article className="p-4">
              <h3 className="text-base font-semibold">{open.subject}</h3>
              <p className="mt-0.5 text-muted-foreground">{open.from}</p>
              <p className="mt-4 leading-6 whitespace-pre-line">{open.text}</p>
            </article>
          </ScrollArea>
        </ResizablePanel>
      </ResizablePanels>
    </div>
  );
}
