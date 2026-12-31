"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import type { CommandGroup } from "@/components/presets/command-menu";
import { TopBar, type TopBarPage } from "@/components/presets/top-bar";
import { PresetsLogo } from "@/registry/examples/logos/presets";

// Sample content: the team page of a platform for agents.
const user = { name: "Lena Hoff", email: "lena@presets.example" };
const accountLinks = [
  { label: "Profile", href: "#profile" },
  { label: "Settings", href: "#settings" },
];
const links: TopBarPage[] = [
  { label: "Runs", href: "#runs", icon: "M7 4.5v15l12-7.5z" },
  { label: "Agents", href: "#agents", icon: "M5 8h14v11H5zM12 8V4M9 13v2M15 13v2M2.5 12v3M21.5 12v3" },
  { label: "Costs", href: "#costs", icon: "M3 6h18v12H3zM3 10h18M7 14.5h3" },
];
const agents: CommandGroup[] = [
  { title: "Agents", items: ["Code review", "Release notes", "Bug triage", "Support"].map((name) => ({ id: name, title: name, onSelect: () => (location.hash = "#agents") })) },
];
const today = [
  { time: "9:30 AM", name: "Review the new sign-in", by: "Owen Adams", state: "Done", color: "green" },
  { time: "10:12 AM", name: "Write the notes for 5.0", by: "Lena Hoff", state: "Waits for you", color: "orange" },
  { time: "10:20 AM", name: "Sort 38 new bug reports", by: "Paige Nash", state: "Running", color: "blue" },
] as const;
const lists: Record<string, [string, string][]> = {
  "#agents": [["Code review", "On every pull request"], ["Release notes", "On every release"], ["Bug triage", "Every morning"], ["Support", "On every question"]],
  "#costs": [["Code review", "$48.20"], ["Support", "$31.75"], ["Bug triage", "$12.40"], ["Release notes", "$3.10"]],
};

const pages: Record<string, { title: string; note: string }> = {
  "#runs": { title: "Runs", note: "Three today. One waits for you." },
  "#agents": { title: "Agents", note: "Four agents work for your team." },
  "#costs": { title: "Costs", note: "$95.45 this month. The limit is $200." },
};

/** Only a plus on phones, so the name keeps its room. */
function NewRun() {
  return (
    <Button size="sm" className="size-8 pointer-coarse:size-9 px-0 @2xl:h-8 @2xl:w-auto @2xl:px-3">
      <svg viewBox="0 0 24 24" className="@2xl:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
      <span className="sr-only @2xl:not-sr-only">New run</span>
    </Button>
  );
}

// Stands in for your server.
const signOut = () => new Promise((resolve) => setTimeout(resolve, 600));

export default function TopBarBasic() {
  // In a real app, this is the path from your router.
  const [current, setCurrent] = useState("#runs");
  useEffect(() => {
    const follow = () => location.hash in pages && setCurrent(location.hash);
    addEventListener("hashchange", follow);
    return () => removeEventListener("hashchange", follow);
  }, []);

  return (
    <TopBar current={current} company="Presets" logo={<PresetsLogo />} pages={links} user={user} accountLinks={accountLinks} search={agents} onSignOut={signOut} action={<NewRun />}>
      <div className="mx-auto max-w-3xl px-4 py-6 @2xl:px-5 @2xl:py-12">
        <h1 className="text-2xl font-semibold tracking-tight">{pages[current].title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{pages[current].note}</p>
        {current === "#runs" && (
          <ul className="mt-6 divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
            {today.map(({ time, name, by, state, color }) => (
              <li key={name} className="grid grid-cols-[4.75rem_minmax(0,1fr)_auto] gap-x-3 px-4 py-4 text-sm @2xl:grid-cols-[6rem_minmax(0,1fr)_auto]">
                <span className="text-muted-foreground tabular-nums">{time}</span>
                <span>
                  <span className="block font-medium">{name}</span>
                  <span className="mt-0.5 block text-muted-foreground">Started by {by}</span>
                </span>
                <Badge variant={color} className="self-start">
                  {state}
                </Badge>
              </li>
            ))}
          </ul>
        )}
        {current in lists && (
          <ul className="mt-6 divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
            {lists[current].map(([name, about]) => (
              <li key={name} className="flex items-center gap-3 px-4 py-3">
                <span className="min-w-0 flex-1 font-medium">{name}</span>
                <span className="text-muted-foreground tabular-nums">{about}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </TopBar>
  );
}
