"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Orbit } from "@/components/presets/orbit";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { type App, AppLogo } from "@/registry/examples/logos/app-logo";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const kinds = [
  { value: "all", label: "All" },
  { value: "agents", label: "Agents" },
  { value: "code", label: "Code" },
  { value: "work", label: "Work" },
];

// The first five stand in the inner ring.
const apps: { app: App; name: string; kind: string; about: string }[] = [
  { app: "github", name: "GitHub", kind: "code", about: "Agents read your issues, and open pull requests for you to review." },
  { app: "claude", name: "Claude", kind: "agents", about: "Runs long tasks, and explains what it did and why." },
  { app: "slack", name: "Slack", kind: "work", about: "Agents ask and answer in the channel where your team talks." },
  { app: "figma", name: "Figma", kind: "work", about: "Turns a frame into a page that uses your own components." },
  { app: "linear", name: "Linear", kind: "work", about: "Assign an issue to an agent. The issue moves along by itself." },
  { app: "openai", name: "OpenAI", kind: "agents", about: "Use GPT models with your own key." },
  { app: "vercel", name: "Vercel", kind: "code", about: "Every change gets a preview link." },
  { app: "cursor", name: "Cursor", kind: "agents", about: "Hand a task over to your editor, and go on there." },
  { app: "stripe", name: "Stripe", kind: "work", about: "Look up a payment while you answer a customer." },
  { app: "cloudflare", name: "Cloudflare", kind: "code", about: "Agents can read your logs and suggest a new rule." },
  { app: "gemini", name: "Gemini", kind: "agents", about: "Use Gemini models with your own key." },
  { app: "notion", name: "Notion", kind: "work", about: "Agents look things up in your pages before they start." },
  { app: "sentry", name: "Sentry", kind: "code", about: "A new error starts a task, with the stack trace in it." },
];

export default function OrbitBasic() {
  const [kind, setKind] = useState("all");
  const [chosen, setChosen] = useState<string>("github");
  const [connected, setConnected] = useState<string[]>(["github", "slack", "claude", "vercel"]);
  const { app, name, about } = apps.find(({ app }) => app === chosen)!;
  const isConnected = connected.includes(app);

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-8">
      <SegmentedControl aria-label="Kind of app" options={kinds} value={kind} onValueChange={setKind} />
      <Orbit
        aria-label="Apps that work with Presets"
        value={chosen}
        onValueChange={setChosen}
        center={<PresetsLogo className="size-1/2" />}
        items={apps.map((item) => ({
          value: item.app,
          label: item.name,
          icon: <AppLogo app={item.app} className="size-[46%]" />,
          mark: connected.includes(item.app) ? "Connected" : undefined,
          faded: kind !== "all" && item.kind !== kind,
        }))}
      />
      <div className="flex w-full max-w-md items-center gap-4 rounded-xl bg-card p-4 shadow-(--shadow-box)">
        <div aria-live="polite" className="min-h-15 min-w-0 flex-1">
          <h3 className="font-semibold">{name}</h3>
          <p className="text-sm text-pretty text-muted-foreground">{about}</p>
        </div>
        <Button size="sm" variant={isConnected ? "secondary" : "default"} onClick={() => setConnected(isConnected ? connected.filter((id) => id !== app) : [...connected, app])}>
          {isConnected ? "Disconnect" : "Connect"}
        </Button>
      </div>
    </div>
  );
}
