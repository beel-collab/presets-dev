"use client";

import { type MessageGroup, NotificationSettings } from "@/components/presets/notification-settings";

// Sample content.
const groups: MessageGroup[] = [
  {
    title: "Deployments",
    messages: [
      { id: "live", name: "New version is live", by: ["email", "app"] },
      { id: "failed", name: "Failed or stopped", by: ["email", "phone", "app"] },
      { id: "today", name: "Summary of the night", description: "Every morning at 7, when something ran.", by: ["phone"] },
    ],
  },
  {
    title: "Conversations",
    messages: [
      { id: "support", name: "Support tickets", by: ["phone", "app"] },
      { id: "team", name: "Comments from your team", description: "Only when someone writes your name.", by: ["app"] },
    ],
  },
  {
    title: "Account",
    messages: [
      { id: "security", name: "Security", description: "New sign-ins and password changes. Always by email.", by: ["email"], always: ["email"] },
      { id: "payments", name: "Invoices and limits", by: ["email"] },
      { id: "tips", name: "Tips and news", description: "Once a month at most.", by: [] },
    ],
  },
];

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 500));

export default function NotificationSettingsBasic() {
  return <NotificationSettings groups={groups} email="lena@presets.example" phone="+49 151 555 2118" onSave={save} onPause={save} profileHref="#profile" />;
}
