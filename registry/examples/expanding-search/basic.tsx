"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ExpandingSearch } from "@/components/presets/expanding-search";

const projects = [
  { name: "Docs site", status: "Building", changed: "just now" },
  { name: "Checkout", status: "Live", changed: "4 min ago" },
  { name: "Help agent", status: "Live", changed: "2 h ago" },
  { name: "Status page", status: "Live", changed: "yesterday" },
  { name: "Old blog", status: "Paused", changed: "March 4" },
];

export default function ExpandingSearchBasic() {
  const [search, setSearch] = useState("");
  const found = projects.filter(({ name }) => name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="min-h-77 w-full max-w-lg rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <header className="group flex items-center gap-3 border-b px-4 py-3">
        {/* On a phone the open field takes the place of the title. */}
        <h3 className="font-semibold max-sm:group-has-[[data-slot=expanding-search][data-open]]:sr-only">Projects</h3>
        <ExpandingSearch aria-label="Search projects" placeholder="Search projects" value={search} onValueChange={setSearch} className="ms-auto" />
        <Button className="rounded-full">New</Button>
      </header>
      <ul className="divide-y px-4 text-sm">
        {found.map(({ name, status, changed }) => (
          <li key={name} className="flex justify-between gap-4 py-3.5">
            <span className="font-medium">{name}</span>
            <span className="text-end text-muted-foreground tabular-nums">
              {status}, {changed}
            </span>
          </li>
        ))}
      </ul>
      <p role="status" className="px-4 text-sm text-muted-foreground">
        {found.length === 0 && <span className="block py-4">No project has that name.</span>}
      </p>
    </div>
  );
}
