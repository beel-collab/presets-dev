"use client";

import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/presets/app-sidebar";
import type { Page, Workspace } from "@/components/presets/app-sidebar-content";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { PresetsLogo } from "@/registry/examples/logos/presets";

// Sample content: a software team with two workspaces.
const user = { name: "Lena Hoff", email: "lena@presets.example" };
const accountLinks = [
  { label: "Profile", href: "#profile" },
  { label: "Settings", href: "#settings" },
];
const workspaceLinks = [
  { label: "New workspace", href: "#new-workspace" },
  { label: "Workspace settings", href: "#workspace-settings" },
];
const pages: Page[] = [
  { label: "Inbox", href: "#inbox", count: 3, icon: "M4 5h16v14H4zM4 13h4.5l1.5 2.5h4l1.5-2.5H20" },
  { label: "My work", href: "#my-work", icon: "M5 6.5l1.5 1.5L9 5M5 13.5l1.5 1.5L9 12M12.5 7H20M12.5 14H20M12.5 20H20M5.5 20H7" },
  { label: "Calendar", href: "#calendar", icon: "M4 6h16v14H4zM4 10.5h16M8.5 3.5V7M15.5 3.5V7" },
  { label: "Customers", href: "#customers", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
];
const workspaces: Workspace[] = [
  {
    id: "presets",
    name: "Presets",
    logo: <PresetsLogo />,
    favorites: ["agents", "billing"],
    projects: [
      { id: "agents", label: "Agents beta", href: "#agents", done: 0.7 },
      { id: "billing", label: "New billing page", href: "#billing", done: 0.35 },
      { id: "mobile", label: "Mobile app", href: "#mobile", done: 0.1 },
      { id: "status", label: "Status page", href: "#status", done: 1 },
      { id: "docs", label: "Docs in three languages", href: "#docs", done: 0.5 },
    ],
  },
  {
    id: "lumen",
    name: "Lumen Labs",
    favorites: [],
    projects: [
      { id: "portal", label: "Customer portal", href: "#portal", done: 0.85 },
      { id: "reports", label: "Weekly reports", href: "#reports", done: 0.2 },
    ],
  },
];
const tasks: [string, string, string][] = [
  ["Limit how long one run can take", "Owen Adams", "Today"],
  ["Write the guide for the first run", "Paige Nash", "Tomorrow"],
  ["Test the approval step on phones", "Sam Ortiz", "Friday"],
  ["Show the cost of each run", "Mira Solberg", "Friday"],
  ["Invite the first ten teams", "Lena Hoff", "Jan 12"],
];

// Stands in for your server.
const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

export default function AppSidebarBasic() {
  // In a real app, this is the path from your router.
  const [current, setCurrent] = useState("#agents");
  useEffect(() => {
    const follow = () => location.hash !== "#main" && setCurrent(location.hash);
    addEventListener("hashchange", follow);
    return () => removeEventListener("hashchange", follow);
  }, []);
  const title = current === "#agents" ? "Agents beta" : current.slice(1, 2).toUpperCase() + current.slice(2).replaceAll("-", " ");

  return (
    <AppSidebar current={current} user={user} pages={pages} workspaces={workspaces} workspaceLinks={workspaceLinks} accountLinks={accountLinks} onSaveFavorites={wait} onSignOut={wait}>
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-12">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Five things are left before the first teams get in.</p>
        <ul className="mt-6 divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
          {tasks.map(([task, person, when]) => (
            <li key={task} className="flex items-center gap-3 px-4 py-3.5">
              <Avatar name={person} aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{task}</span>
                <span className="block text-muted-foreground">{person}</span>
              </span>
              {when === "Today" ? <Badge variant="orange">Today</Badge> : <span className="shrink-0 text-muted-foreground">{when}</span>}
            </li>
          ))}
        </ul>
      </div>
    </AppSidebar>
  );
}
