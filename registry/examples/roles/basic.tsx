"use client";

import { type Permission, Roles, type WorkspaceRole } from "@/components/presets/roles";

// Sample content: a software team.
const permissions: { title: string; list: Permission[] }[] = [
  {
    title: "Projects",
    list: [
      { id: "projects.see", name: "See projects" },
      { id: "projects.deploy", name: "Deploy", needs: "projects.see" },
      { id: "projects.delete", name: "Delete projects", needs: "projects.see" },
    ],
  },
  {
    title: "API keys",
    list: [
      { id: "keys.see", name: "See keys" },
      { id: "keys.make", name: "Make new keys", needs: "keys.see" },
    ],
  },
  {
    title: "Billing",
    list: [
      { id: "billing.see", name: "See invoices" },
      { id: "billing.reports", name: "Download reports", needs: "billing.see" },
    ],
  },
  {
    title: "Team",
    list: [
      { id: "team.see", name: "See the team" },
      { id: "team.invite", name: "Invite people", needs: "team.see" },
    ],
  },
];
const roles: WorkspaceRole[] = [
  { id: "owner", name: "Owner", people: 1, allowed: [], locked: true },
  { id: "admin", name: "Admin", people: 3, allowed: ["projects.see", "projects.deploy", "projects.delete", "keys.see", "keys.make", "billing.see", "team.see", "team.invite"] },
  { id: "developer", name: "Developer", people: 14, allowed: ["projects.see", "projects.deploy", "keys.see", "team.see"] },
  { id: "finance", name: "Finance", people: 2, allowed: ["projects.see", "billing.see", "billing.reports"] },
];

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function RolesBasic() {
  return <Roles roles={roles} permissions={permissions} onSave={save} />;
}
