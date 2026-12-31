"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { SwipeActions, SwipeActionsRow } from "@/components/presets/swipe-actions";
import { toast } from "@/components/presets/toast";
import { cn } from "@/lib/utils";
import { archiveIcon, deleteIcon, mailIcon } from "@/registry/examples/swipe-actions/icons";

// Sample messages. Replace them with yours.
const sample = [
  { id: "a", from: "Mira Solberg", time: "9:41", subject: "Two people to meet", text: "Both know React well.", unread: true },
  { id: "b", from: "Owen Adams", time: "8:15", subject: "Invoice 2048", text: "Due on Friday.", unread: false },
  { id: "c", from: "Paige Nash", time: "Yesterday", subject: "Friday at two", text: "I booked the room upstairs.", unread: true },
  { id: "d", from: "Sam Ortiz", time: "Monday", subject: "Numbers for the launch", text: "Sign-ups are up 18 percent.", unread: false },
];

export default function SwipeActionsBasic() {
  const [messages, setMessages] = useState(sample);

  function remove(id: string, words: string) {
    const place = messages.findIndex((message) => message.id === id);
    setMessages((now) => now.filter((message) => message.id !== id));
    toast(words, {
      action: { label: "Undo", onClick: () => setMessages((now) => (now.some((message) => message.id === id) ? now : now.toSpliced(place, 0, messages[place]))) },
    });
  }

  if (!messages.length) return <p className="text-muted-foreground">No messages left. Good work.</p>;
  return (
    <SwipeActions aria-label="Inbox" className="max-w-lg">
      {messages.map(({ id, from, time, subject, text, unread }) => (
        <SwipeActionsRow
          key={id}
          label={`the message from ${from}`}
          // The menu stands on the line of the time.
          className="items-start pt-2"
          defaultOpen={id === "b" && messages === sample ? "end" : undefined}
          start={[{ label: unread ? "Read" : "Unread", icon: mailIcon, tone: "blue", keepsRow: true, onAction: () => setMessages((now) => now.map((message) => (message.id === id ? { ...message, unread: !unread } : message))) }]}
          end={[
            { label: "Archive", icon: archiveIcon, tone: "green", onAction: () => remove(id, "Message archived") },
            { label: "Delete", icon: deleteIcon, tone: "red", onAction: () => remove(id, "Message deleted") },
          ]}
        >
          <div className="flex gap-3.5 pt-1.5 pb-3.5 ps-4 text-sm">
            <Avatar name={from} aria-hidden="true" className="mt-0.5" />
            <div className="min-w-0 flex-1">
              {/* When there is no room for the time, it goes and the name stays. */}
              <p className="flex h-6 flex-wrap items-center gap-x-2 overflow-hidden">
                <span className={cn("truncate text-base leading-6", unread ? "font-semibold" : "font-medium")}>{from}</span>
                {unread && (
                  <span className="size-2 shrink-0 rounded-full bg-primary">
                    <span className="sr-only">Unread</span>
                  </span>
                )}
                <span className="ms-auto shrink-0 text-muted-foreground tabular-nums">{time}</span>
              </p>
              <p className="truncate">{subject}</p>
              <p className="truncate text-muted-foreground">{text}</p>
            </div>
          </div>
        </SwipeActionsRow>
      ))}
    </SwipeActions>
  );
}
