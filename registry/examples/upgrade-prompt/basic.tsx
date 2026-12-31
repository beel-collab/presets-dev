"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Avatar } from "@/components/presets/avatar";
import { BarChart } from "@/components/presets/bar-chart";
import { Button } from "@/components/presets/button";
import { UpgradePrompt } from "@/components/presets/upgrade-prompt";
import { account, agentCost, thirdWorkspace } from "./sample";

// Sample content: a team with two workspaces.
const firstWorkspaces = [
  { name: "Web app", people: ["Lena Hoff", "Owen Adams", "Paige Nash", "Sam Ortiz", "Ines Duarte"] },
  { name: "Mobile app", people: ["Noah Lindqvist", "Holly Shaw", "Mira Solberg"] },
];
const costs = [
  { label: "Mon", value: 81 },
  { label: "Tue", value: 94 },
  { label: "Wed", value: 112 },
  { label: "Thu", value: 99 },
  { label: "Fri", value: 87 },
  { label: "Sat", value: 27 },
  { label: "Sun", value: 24 },
];

/** Both forms in one app: a dialog when the workspaces are full, and a card where the agent cost will be. */
export default function UpgradePromptBasic() {
  // In a real app, this comes from your server.
  const [hasBusiness, setHasBusiness] = useState(false);
  const [workspaces, setWorkspaces] = useState(firstWorkspaces);
  const [asking, setAsking] = useState(false);
  const add = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  // Stands in for your server. It takes a moment and always works.
  async function upgrade() {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setHasBusiness(true);
  }

  function addWorkspace() {
    flushSync(() => setWorkspaces((all) => [...all, { name: `Workspace ${all.length + 1}`, people: [] }]));
    (list.current?.lastElementChild as HTMLElement | null)?.focus();
  }

  return (
    <div className="@container w-full max-w-4xl text-sm">
      <section aria-labelledby="upgrade-demo-workspaces">
        <div className="flex items-center justify-between gap-4">
          <h2 id="upgrade-demo-workspaces" className="text-lg font-semibold">
            Workspaces
          </h2>
          <Button ref={add} variant="secondary" onClick={() => (hasBusiness ? addWorkspace() : setAsking(true))}>
            Add a workspace
          </Button>
        </div>
        <ul ref={list} className="mt-4 grid gap-3 @lg:grid-cols-2 @3xl:grid-cols-3">
          {workspaces.map(({ name, people }) => (
            <li
              key={name}
              tabIndex={-1}
              className="rounded-lg bg-muted p-4 outline-ring transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 motion-reduce:transition-none starting:scale-95 starting:opacity-0"
            >
              <p className="font-semibold">{name}</p>
              <div className="mt-3 flex h-7 items-center">
                {people.map((person) => (
                  <Avatar key={person} name={person} size="sm" className="ring-2 ring-muted not-first:-ml-1" />
                ))}
                {people.length === 0 && <span className="text-muted-foreground">Nobody is here yet</span>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <UpgradePrompt
        billingHref="#billing"
        {...account}
        {...thirdWorkspace}
        open={asking}
        onOpenChange={setAsking}
        returnFocus={add}
        onUpgrade={upgrade}
        goOnLabel="Add the workspace"
        onGoOn={addWorkspace}
      />

      <h2 className="mt-10 mb-4 text-lg font-semibold">This week</h2>
      <UpgradePrompt billingHref="#billing" {...account} {...agentCost} unlocked={hasBusiness} onUpgrade={upgrade}>
        <section aria-label="Agent cost" className="rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 @lg:p-5">
          <p className="text-muted-foreground">Agent cost</p>
          <p className="mt-0.5 text-3xl font-semibold tracking-tight tabular-nums">$524</p>
          <BarChart label="Agent cost this week" data={costs} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} className="mt-5 h-48" />
        </section>
      </UpgradePrompt>
    </div>
  );
}
