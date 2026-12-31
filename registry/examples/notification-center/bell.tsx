"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { NotificationBell } from "@/components/presets/notification-center";
import type { NotificationItem } from "@/components/presets/notification-center-state";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const messages = [
  { person: "Owen Adams", title: "asked you to review Rate limits", text: "It should be merged before tomorrow at 9:30." },
  { person: "Paige Nash", title: "mentioned you in Pricing page", text: "Is the yearly price with or without tax?" },
  { person: "Mira Solberg", title: "finished the design for the sign-up page" },
];

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 500));

export default function NotificationCenterBell() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  function send() {
    const number = notifications.length;
    const { person, ...rest } = messages[number % messages.length];
    setNotifications([{ id: `${number}`, person: { name: person }, at: Date.now(), ...rest }, ...notifications]);
  }

  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-transparent bg-background shadow-(--shadow-box)">
      <div className="flex h-12 items-center justify-between border-b px-4">
        <PresetsLogo />
        <NotificationBell notifications={notifications} onChange={save} />
      </div>
      <div className="flex flex-col items-center gap-4 px-5 py-14 text-center text-sm">
        <p className="text-muted-foreground">Send yourself a notification, then open the bell.</p>
        <Button variant="secondary" onClick={send}>
          Send a notification
        </Button>
      </div>
    </div>
  );
}
