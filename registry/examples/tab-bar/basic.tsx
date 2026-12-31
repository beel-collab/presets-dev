"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { TabBar } from "@/components/presets/tab-bar";
import { AppLogo } from "@/registry/examples/logos/app-logo";
import { icons, pages } from "./sample";

export default function TabBarBasic() {
  const [open, setOpen] = useState("home");
  const page = pages.find(({ value }) => value === open)!;

  return (
    <div className="flex h-96 w-full max-w-88 flex-col rounded-4xl border bg-muted p-4 text-sm">
      <h3 className="px-2 pt-2 text-2xl font-semibold tracking-tight">{page.title}</h3>
      <ul key={open} className="mt-4 grid flex-1 content-start gap-2 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
        {page.rows.map(({ title, note, app, isPerson }) => (
          <li key={title} className="flex items-center gap-3 rounded-2xl bg-card p-3 text-card-foreground">
            {app ? (
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
                <AppLogo app={app} className="size-5.5" />
              </span>
            ) : isPerson ? (
              <Avatar name={title} aria-hidden="true" className="size-10" />
            ) : (
              <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-soft text-blue-ink">
                {icons.projects}
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate font-semibold">{title}</span>
              <span className="block truncate text-muted-foreground">{note}</span>
            </span>
          </li>
        ))}
      </ul>
      <TabBar
        value={open}
        onValueChange={setOpen}
        items={pages.map(({ value, label, count }) => ({ value, label, icon: icons[value], count: value === open ? 0 : count }))}
      />
    </div>
  );
}
