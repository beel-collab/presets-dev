"use client";

import { NotificationCenter } from "@/components/presets/notification-center";
import { AppLogo } from "@/registry/examples/logos/app-logo";
import type { NotificationItem } from "@/components/presets/notification-center-state";

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

// Sample content, newest first: a software team, its apps and its agents.
const notifications: NotificationItem[] = [
  {
    id: "1",
    icon: <AppLogo app="claude-code" />,
    title: "Claude Code opened a pull request: Fix the sign-in redirect",
    text: "3 files changed. All 148 tests pass.",
    at: minutesAgo(4),
    href: "#pull-482",
    actions: [
      { id: "approve", label: "Approve", result: "Approved" },
      { id: "decline", label: "Request changes", result: "Changes requested", asksForText: true },
    ],
  },
  {
    id: "2",
    person: { name: "Paige Nash" },
    title: "mentioned you in Billing migration",
    text: "Can you confirm how we handle credits for annual plans? I need it before Thursday’s release.",
    at: minutesAgo(26),
    href: "#billing-migration",
    actions: [{ id: "reply", label: "Reply", result: "You replied", asksForText: true }],
  },
  {
    id: "3",
    icon: <AppLogo app="vercel" />,
    title: "Your build on feature/rate-limits failed",
    text: "Type error in app/api/limits/route.ts, line 42. Production is not affected.",
    at: minutesAgo(48),
    href: "#build",
    actions: [{ id: "fix", label: "Ask Claude Code to fix it", result: "Claude Code is on it" }],
  },
  { id: "4", icon: <AppLogo app="linear" />, title: "ENG-214 was assigned to you", text: "Rate limits for the public API", at: minutesAgo(60 * 3), href: "#eng-214" },
  { id: "5", icon: <AppLogo app="stripe" />, title: "Your payout of $8,240.00 is on its way", text: "It arrives on January 2.", at: minutesAgo(60 * 21), href: "#payout", read: true },
  { id: "6", icon: <AppLogo app="figma" />, title: "Mira Solberg commented on Checkout, version 2", text: "The empty cart needs its own state.", at: minutesAgo(60 * 27), href: "#checkout", read: true },
  { id: "7", icon: <AppLogo app="slack" />, title: "Sam Ortiz mentioned you in #launch", at: minutesAgo(60 * 50), href: "#launch", read: true },
];

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 500));

export default function NotificationCenterBasic() {
  return <NotificationCenter notifications={notifications} onChange={save} />;
}
