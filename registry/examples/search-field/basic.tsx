"use client";

import { useState } from "react";
import { SearchField } from "@/components/presets/search-field";

const projects = [
  { name: "Login page", team: "Accounts" },
  { name: "Checkout", team: "Payments" },
  { name: "Audit log", team: "Security" },
  { name: "Help agent", team: "Support" },
  { name: "Changelog", team: "Docs" },
  { name: "Status page", team: "Platform" },
];

export default function SearchFieldBasic() {
  const [search, setSearch] = useState("log");
  const wanted = search.trim().toLowerCase();
  const matches = projects.filter(({ name }) => name.toLowerCase().includes(wanted));

  return (
    <div className="h-72 w-full max-w-sm">
      <SearchField aria-label="Search projects" placeholder="Search projects" value={search} onValueChange={setSearch} />
      <p role="status" className="mt-4 text-xs text-muted-foreground">
        {matches.length === 0 ? "No project has that name." : wanted ? `${matches.length} of ${projects.length} projects` : `${projects.length} projects`}
      </p>
      <ul className="mt-1 divide-y text-sm">
        {matches.map(({ name, team }) => {
          const start = name.toLowerCase().indexOf(wanted);
          return (
            <li key={name} className="flex items-baseline justify-between gap-4 py-2">
              <span className="font-medium">
                {name.slice(0, start)}
                <mark className="rounded-[3px] bg-yellow-soft text-yellow-ink">{name.slice(start, start + wanted.length)}</mark>
                {name.slice(start + wanted.length)}
              </span>
              <span className="text-xs text-muted-foreground">{team}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
