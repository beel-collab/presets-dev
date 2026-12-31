"use client";

import { useState } from "react";
import { Checklist } from "@/components/presets/checklist";
import { Switch } from "@/components/presets/switch";

export default function ChecklistElsewhere() {
  const [settings, setSettings] = useState([
    { id: "backup", title: "Back up every night", description: "Turn it on in the settings next to this list.", done: false },
    { id: "domain", title: "Use your own domain", description: "People see presets.example, not our address.", done: false },
    { id: "invoices", title: "Send invoices to your accountant", description: "They get a copy on the first of each month.", done: false },
  ]);

  return (
    <div className="grid w-full max-w-3xl items-start gap-6 sm:grid-cols-2">
      <div className="grid gap-5 py-4">
        {settings.map(({ id, title, done }) => (
          <label key={id} className="flex items-center justify-between gap-4 text-sm">
            {title}
            <Switch checked={done} onCheckedChange={(checked) => setSettings(settings.map((item) => (item.id === id ? { ...item, done: checked } : item)))} />
          </label>
        ))}
      </div>
      <Checklist title="Before you go live" items={settings} doneTitle="Ready to go live" doneText="Everything is on." />
    </div>
  );
}
