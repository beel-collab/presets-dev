import type { App } from "@/registry/examples/logos/app-logo";

// Sample content. Your app gets this from its server.
export interface Row {
  title: string;
  detail: string;
  state: string;
  tint: "blue" | "green" | "yellow" | "destructive" | "secondary";
  person?: string;
  app?: App;
}

export interface Page {
  href: string;
  label: string;
  /** An SVG path on a 24 by 24 grid. */
  icon: string;
  count?: number;
  text: string;
  action: string;
  rows: Row[];
}

export const pages: Page[] = [
  {
    href: "#projects",
    label: "Projects",
    icon: "M3 6h6l2 2.5h10V19H3z",
    count: 6,
    text: "Everything your team has online.",
    action: "New project",
    rows: [
      { title: "Dashboard", detail: "Faster search, 4 min ago", state: "Building", tint: "blue", person: "Owen Adams" },
      { title: "Billing API", detail: "Refunds for single items, 1 hour ago", state: "2 errors", tint: "destructive", person: "Paige Nash" },
      { title: "Docs", detail: "New page about webhooks, 2 hours ago", state: "Live", tint: "green", person: "Sam Ortiz" },
      { title: "Status page", detail: "Shorter messages, yesterday", state: "Live", tint: "green", person: "Mira Solberg" },
      { title: "Mobile app", detail: "Sign in with a passkey, yesterday", state: "Live", tint: "green", person: "Lena Hoff" },
      { title: "Old website", detail: "Last change on October 4", state: "Paused", tint: "secondary", person: "Jonas Weber" },
    ],
  },
  {
    href: "#agents",
    label: "Agents",
    icon: "M5 8.5h14V19H5zM12 8.5V4.5M9.5 12.5v2M14.5 12.5v2",
    count: 3,
    text: "What they work on, and where they need you.",
    action: "Start an agent",
    rows: [
      { title: "Fix the lost carts", detail: "Claude Code in Dashboard, 6 min", state: "Working", tint: "blue", app: "claude-code" },
      { title: "Update the date library", detail: "Codex in Billing API, 12 min", state: "Asks you", tint: "yellow", app: "codex" },
      { title: "Write tests for refunds", detail: "Cursor in Billing API, 31 min", state: "Done", tint: "green", app: "cursor" },
    ],
  },
  {
    href: "#logs",
    label: "Logs",
    icon: "M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h3",
    text: "The last messages from all projects.",
    action: "Download",
    rows: [
      { title: "POST /refunds took 4.2 seconds", detail: "Billing API, 14:32:08", state: "Slow", tint: "yellow" },
      { title: "The database did not answer", detail: "Billing API, 14:31:55", state: "Error", tint: "destructive" },
      { title: "Version 4.2 is live", detail: "Docs, 12:40:12", state: "Info", tint: "secondary" },
      { title: "A new key was made", detail: "Dashboard, 11:05:47", state: "Info", tint: "secondary" },
    ],
  },
  {
    href: "#members",
    label: "Members",
    icon: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 19.5a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14a6.5 6.5 0 0 1 3.5 5.5",
    count: 6,
    text: "People who can open these projects.",
    action: "Invite people",
    rows: [
      { title: "Lena Hoff", detail: "lena@presets.example", state: "Owner", tint: "secondary", person: "Lena Hoff" },
      { title: "Owen Adams", detail: "owen@presets.example", state: "Admin", tint: "secondary", person: "Owen Adams" },
      { title: "Paige Nash", detail: "paige@presets.example", state: "Member", tint: "secondary", person: "Paige Nash" },
      { title: "Sam Ortiz", detail: "sam@presets.example", state: "Member", tint: "secondary", person: "Sam Ortiz" },
      { title: "Mira Solberg", detail: "mira@presets.example", state: "Member", tint: "secondary", person: "Mira Solberg" },
      { title: "Jonas Weber", detail: "Invited on Monday", state: "Waiting", tint: "yellow", person: "Jonas Weber" },
    ],
  },
];

export const builds = [
  { label: "Mon", value: 18 },
  { label: "Tue", value: 24 },
  { label: "Wed", value: 31 },
  { label: "Thu", value: 22 },
  { label: "Fri", value: 19 },
  { label: "Sat", value: 5 },
  { label: "Sun", value: 7 },
];
