"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@/components/presets/button";
import { Input } from "@/components/presets/input";
import { OnboardingChecklist } from "@/components/presets/onboarding-checklist";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Switch } from "@/components/presets/switch";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const regions = ["Frankfurt", "Virginia", "Tokyo"];

export default function OnboardingChecklistBasic() {
  const [projects, setProjects] = useState<string[]>([]);
  const [region, setRegion] = useState<string | null>(null);
  const [online, setOnline] = useState(false);
  const [guide, setGuide] = useState(true);

  // Each step is done when the product says so, wherever people did it.
  const steps = [
    { id: "account", title: "Create your account", description: "You signed up as lena@presets.example.", done: true },
    { id: "project", title: "Add your first project", description: "Give it a name that your team knows, such as the name of your app.", target: "new-project", done: projects.length > 0 },
    { id: "region", title: "Choose where it runs", description: "Take the place that is closest to your users.", target: "region", done: region !== null },
    { id: "online", title: "Put your app online", description: "Then everyone with the link can open it.", target: "app-online", done: online },
  ];

  return (
    <div className="@container relative w-full overflow-hidden rounded-2xl border border-transparent bg-background shadow-(--shadow-box)">
      <header className="flex h-14 items-center justify-between border-b px-4 @3xl:px-6">
        <PresetsLogo />
        <Button id="help" variant="ghost" size="sm" onClick={() => setGuide(!guide)}>
          Help
        </Button>
      </header>
      <div className="flex max-w-lg flex-col @3xl:max-w-md gap-9 px-4 pt-6 pb-44 @3xl:min-h-[34rem] @3xl:px-6">
        <section className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold">Projects</h3>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const name = String(new FormData(event.currentTarget).get("name")).trim();
              if (name) setProjects([name, ...projects]);
              event.currentTarget.reset();
            }}
          >
            <Input id="new-project" name="name" aria-label="Name of the project" placeholder="web-app" autoComplete="off" />
            <Button type="submit" variant="secondary">
              Add
            </Button>
          </form>
          {projects.length > 0 && (
            <ul className="divide-y border-y text-sm">
              {projects.map((name, index) => (
                <li key={projects.length - index} className="flex justify-between gap-4 py-3 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
                  <span className="min-w-0 wrap-anywhere">{name}</span>
                  <span className="text-muted-foreground">Ready</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="flex flex-col divide-y">
          <h3 className="pb-2 text-lg font-semibold">Settings</h3>
          <Setting name="Region">
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger id="region" aria-label="Region" className="w-44">
                <SelectValue placeholder="Choose" />
              </SelectTrigger>
              <SelectContent>
                {regions.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Setting>
          <Setting name="App is online">
            <Switch id="app-online" aria-label="App is online" checked={online} onCheckedChange={setOnline} />
          </Setting>
        </section>
      </div>
      <OnboardingChecklist
        className="absolute"
        steps={steps}
        home="help"
        open={guide}
        onOpenChange={setGuide}
        doneText="Your app is online now. You find this list again under Help."
      />
    </div>
  );
}

function Setting({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 text-sm">
      {name}
      {children}
    </div>
  );
}
