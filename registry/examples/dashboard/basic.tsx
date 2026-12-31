"use client";

import { Dashboard } from "@/components/presets/dashboard";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { activity, bottomLinks, invoices, links, ranges } from "./sample";

// Sample content.
const user = { name: "Maya Lind", email: "maya@example.com" };

// Stands in for your server.
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 600));
let number = 1046;
async function create(invoice: { company: string; amount: number; due: string }) {
  await wait();
  number += 1;
  return { ...invoice, id: number, status: "Open" as const };
}

export default function DashboardBasic() {
  return (
    <Dashboard
      company="Presets"
      logo={<PresetsLogo />}
      links={links}
      bottomLinks={bottomLinks}
      current="#overview"
      user={user}
      onSignOut={wait}
      ranges={ranges}
      activity={activity}
      invoices={invoices}
      onCreate={create}
      onStatusChange={wait}
      onDelete={wait}
      onRestore={wait}
    />
  );
}
