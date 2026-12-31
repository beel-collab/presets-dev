"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/presets/dialog";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { type WorkspaceOption, WorkspaceSwitcher } from "@/components/presets/workspace-switcher";
import { cn } from "@/lib/utils";
import { logos } from "./logos";

const start: (WorkspaceOption & { tasks: number; next: string[] })[] = [
  { id: "presets", name: "Presets", logo: logos.Presets, role: "Owner", detail: "Team plan · 12 people", tasks: 18, next: ["Notes for the release", "Answer the security review", "Plan the week with Owen"] },
  { id: "lumen", name: "Lumen Labs", color: "purple", unread: 3, role: "Admin", detail: "Business plan · 34 people", tasks: 6, next: ["Icons for the toolbar", "New colors for charts", "Check the empty pages"] },
  { id: "fjord", name: "Fjord Bank", color: "blue", role: "Member", detail: "Business plan · 61 people", tasks: 41, next: ["Texts for the receipt", "Test the transfer form", "Names for the accounts"] },
  { id: "nordlys", name: "Nordlys Studio", color: "teal", role: "Guest", detail: "Team plan · 9 people", tasks: 12, next: ["Colors for the sign-in page", "Photos for the start page", "Send the invoice"] },
  { id: "shaw", name: "Shaw Health", color: "pink", unread: 12, role: "Member", detail: "Business plan · 87 people", tasks: 23, next: ["Test the new search", "Fix the print view", "Translate the reminders"] },
  { id: "osborn", name: "Osborn Logistics", color: "orange", role: "Admin", detail: "Team plan · 27 people", tasks: 7, next: ["Checkout on small phones", "Faster parcel list", "Merge the address forms"] },
  { id: "adams", name: "Adams Software", color: "green", role: "Guest", detail: "Free plan · 4 people", tasks: 9, next: ["Names for shared folders", "Write the first help page", "Choose a price"] },
  { id: "harbor", name: "Harbor Finance", color: "yellow", unread: 1, role: "Member", detail: "Team plan · 18 people", tasks: 15, next: ["Dates in the calendar", "Round the totals", "Export for the tax office"] },
];
const pages = ["Tasks", "Projects", "People"];

export default function WorkspaceSwitcherBasic() {
  const [list, setList] = useState(start);
  const [id, setId] = useState("presets");
  const [isAdding, setIsAdding] = useState(false);
  const { name, tasks, next } = list.find((one) => one.id === id)!;

  function add(data: FormData) {
    const added = { id: crypto.randomUUID(), name: String(data.get("name")), role: "Owner", detail: "Free plan · only you", tasks: 0, next: ["Add your first task"] };
    setList([...list, added]);
    setId(added.id);
    setIsAdding(false);
  }

  return (
    // As tall as the open list, which starts open here so you can see it.
    <div className="grid min-h-128 w-full max-w-3xl overflow-hidden max-sm:content-start rounded-xl border border-transparent bg-card shadow-(--shadow-box) sm:grid-cols-[18rem_1fr]">
      <div className="p-2.5 max-sm:border-b sm:border-e">
        <WorkspaceSwitcher
          defaultOpen
          workspaces={list}
          value={id}
          onValueChange={async (to) => {
            // Stands in for your server.
            await new Promise((done) => setTimeout(done, 500));
            setId(to);
          }}
          onAdd={() => setIsAdding(true)}
        />
        <ul className="mt-2 space-y-0.5 text-sm max-sm:hidden">
          {pages.map((page, index) => (
            <li key={page} className={cn("flex h-9 items-center rounded-md px-2.5", index === 0 ? "bg-secondary font-medium" : "text-muted-foreground")}>
              {page}
            </li>
          ))}
        </ul>
      </div>
      <div className="p-5 sm:ps-14">
        <h3 className="text-sm text-muted-foreground">Open tasks at {name}</h3>
        <p className="mt-1 text-5xl font-semibold tracking-tight tabular-nums">{tasks}</p>
        <ul className="mt-6 divide-y border-t text-sm">
          {next.map((task) => (
            <li key={task} className="py-3">
              {task}
            </li>
          ))}
        </ul>
      </div>
      <Dialog open={isAdding} onOpenChange={setIsAdding}>
        <DialogContent>
          <form action={add} className="contents">
            <DialogTitle>Add a workspace</DialogTitle>
            <DialogDescription>For another company or team. You can invite people later.</DialogDescription>
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input name="name" required autoComplete="organization" />
            </Field>
            <DialogFooter>
              <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
              <Button type="submit">Add workspace</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
