"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { EmptyState } from "@/components/presets/empty-state";
import { SearchField } from "@/components/presets/search-field";

const repositories = ["presets/api", "presets/docs", "presets/handbook", "presets/mobile", "presets/web"];

export default function EmptyStateSearch() {
  const [search, setSearch] = useState("handbok");
  const field = useRef<HTMLDivElement>(null);
  const found = repositories.filter((name) => name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div ref={field} className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <div className="border-b p-3">
        <SearchField aria-label="Search repositories" placeholder="Search repositories" value={search} onValueChange={setSearch} />
      </div>
      <div className="grid min-h-80">
        {found.length ? (
          <ul className="divide-y self-start text-sm">
            {found.map((name) => (
              <li key={name} className="px-4 py-3">
                {name}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            kind="no-results"
            className="self-center"
            title={`No repositories match “${search.trim()}”`}
            description="Check the spelling, or try a part of the name."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch("");
                  // The button goes away, so focus moves back to the search.
                  field.current?.querySelector("input")?.focus();
                }}
              >
                Clear search
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}
