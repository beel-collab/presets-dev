"use client";

import { useContext } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import {
  DropdownMenu,
  DropdownMenuCheckbox,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";
import { daysLeft, Icon } from "@/components/presets/kanban-card";
import { areas, KanbanContext, type Task } from "@/components/presets/kanban-state";
import { SearchField } from "@/components/presets/search-field";
import { cn } from "@/lib/utils";

export interface Filters {
  search: string;
  people: string[];
  areas: string[];
  /** Only what is late or due in the next days. */
  isSoon: boolean;
}

export const noFilters: Filters = { search: "", people: [], areas: [], isSoon: false };
export const isFiltered = ({ search, people, areas, isSoon }: Filters) => Boolean(search.trim() || people.length || areas.length || isSoon);

export function matches({ title, note = "", owner = "", area, due }: Task, filters: Filters, today: string) {
  const words = filters.search.toLowerCase().split(/\s+/);
  const text = `${title} ${note} ${owner} ${area}`.toLowerCase();
  return (
    words.every((word) => text.includes(word)) &&
    (!filters.people.length || filters.people.includes(owner)) &&
    (!filters.areas.length || filters.areas.includes(area)) &&
    (!filters.isSoon || (due !== undefined && daysLeft(due, today) <= 7))
  );
}

const toggle = (list: string[], one: string) => (list.includes(one) ? list.filter((other) => other !== one) : [...list, one]);

export function KanbanFilters({ filters, onChange }: { filters: Filters; onChange: (filters: Filters) => void }) {
  const { people } = useContext(KanbanContext);
  const chosen = filters.people.length + filters.areas.length + Number(filters.isSoon);
  return (
    <div role="search" aria-label="Tasks" className="flex min-w-0 flex-1 items-center gap-2">
      <SearchField
        aria-label="Search tasks"
        placeholder="Search tasks"
        value={filters.search}
        onValueChange={(search) => onChange({ ...filters, search })}
        className="min-w-0 flex-1 @2xl:max-w-60"
      />
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="secondary" className="px-3" />}>
          <Icon path="M4 7h16M7 12h10M10 17h4" />
          Filter
          {chosen > 0 && <span className="min-w-[1ch] text-muted-foreground tabular-nums">{chosen}</span>}
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Person</DropdownMenuLabel>
            {people.map((person) => (
              <DropdownMenuCheckbox key={person} checked={filters.people.includes(person)} onCheckedChange={() => onChange({ ...filters, people: toggle(filters.people, person) })}>
                {person}
              </DropdownMenuCheckbox>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Kind of work</DropdownMenuLabel>
            {areas.map((area) => (
              <DropdownMenuCheckbox key={area} checked={filters.areas.includes(area)} onCheckedChange={() => onChange({ ...filters, areas: toggle(filters.areas, area) })}>
                {area}
              </DropdownMenuCheckbox>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuCheckbox checked={filters.isSoon} onCheckedChange={(isSoon) => onChange({ ...filters, isSoon })}>
            Late or due this week
          </DropdownMenuCheckbox>
          {isFiltered(filters) && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onChange(noFilters)}>Clear all</DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {/* The quick way on large screens. Press a face to see only the tasks of that person. */}
      <div role="group" aria-label="Show only tasks of" className="hidden items-center gap-0.5 pl-2 @4xl:flex">
        {people.map((person) => {
          const isOn = filters.people.includes(person);
          return (
            <button
              key={person}
              type="button"
              aria-pressed={isOn}
              title={person}
              onClick={() => onChange({ ...filters, people: toggle(filters.people, person) })}
              className={cn(
                "cursor-pointer rounded-full border-2 border-transparent p-0.5 outline-ring transition-[opacity,border-color] hover:opacity-100 focus-visible:outline-2 aria-pressed:border-primary motion-reduce:transition-none",
                filters.people.length > 0 && !isOn && "opacity-50",
              )}
            >
              <Avatar name={person} size="sm" />
            </button>
          );
        })}
      </div>
      {isFiltered(filters) && (
        <Button variant="ghost" className="hidden px-3 text-muted-foreground @2xl:inline-flex"
          onClick={(event) => {
            onChange(noFilters);
            // This button goes away, so the focus goes to the search.
            event.currentTarget.parentElement?.querySelector("input")?.focus();
          }}
        >
          Clear
        </Button>
      )}
    </div>
  );
}
