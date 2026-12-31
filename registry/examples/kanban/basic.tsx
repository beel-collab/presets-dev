"use client";

import { Kanban } from "@/components/presets/kanban";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { pages, people, sampleTasks, today } from "./sample";

// Sample content.
export const user = { name: "Lena Hoff", email: "lena@presets.example" };
export const workspaces = [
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

// Stands in for your server.
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export default function KanbanBasic() {
  return (
    <Kanban
      user={user}
      workspaces={workspaces}
      pages={pages}
      project="Agents beta"
      current="#agents"
      today={today}
      people={people}
      tasks={sampleTasks}
      onSave={wait}
      onSaveFavorites={wait}
      onSignOut={wait}
    />
  );
}
