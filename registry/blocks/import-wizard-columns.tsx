"use client";

import { Checkbox } from "@/components/presets/checkbox";
import type { CsvRow } from "@/components/presets/import-wizard-csv";
import type { ImportField } from "@/components/presets/import-wizard-fields";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { cn } from "@/lib/utils";

const nowhere = "none";

interface ImportColumnsProps {
  fields: ImportField[];
  names: string[];
  rows: CsvRow[];
  /** The field of each column, or null. */
  matches: (string | null)[];
  onChange: (matches: (string | null)[]) => void;
  hasNames: boolean;
  onHasNamesChange: (hasNames: boolean) => void;
}

/** Each column of the file with a few of its values, and the field it goes to. */
export function ImportColumns({ fields, names, rows, matches, onChange, hasNames, onHasNamesChange }: ImportColumnsProps) {
  const choices = [{ value: nowhere, label: "Leave out" }, ...fields.map(({ id, label }) => ({ value: id, label }))];

  function choose(column: number, id: string) {
    // A field has one column. Choosing it here takes it away from the other one.
    onChange(matches.map((old, index) => (index === column ? (id === nowhere ? null : id) : old === id ? null : old)));
  }

  return (
    <>
      <ul className="divide-y">
        {names.map((name, column) => {
          const field = matches[column];
          const examples = [...new Set(rows.slice(0, 30).flatMap(({ cells }) => cells[column]?.trim() || []))].slice(0, 3);
          return (
            <li key={column} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,9rem)] items-center gap-3 py-2.5 text-sm @lg:grid-cols-[minmax(0,1fr)_auto_12rem]">
              <div className={cn("min-w-0 transition-opacity", !field && "opacity-60")}>
                <p className="truncate font-medium">{name}</p>
                <p className="truncate text-xs leading-5 text-muted-foreground">{examples.join(" · ") || "Empty"}</p>
              </div>
              <svg viewBox="0 0 24 24" className={cn("size-4 text-muted-foreground transition-opacity", !field && "opacity-30")} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12h16M14 6l6 6-6 6" />
              </svg>
              <Select items={choices} value={field ?? nowhere} onValueChange={(id) => id && choose(column, id)}>
                <SelectTrigger aria-label={`Where “${name}” goes`} data-column={column} className={cn(!field && "text-muted-foreground")}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {choices.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                      {value !== field && matches.includes(value) && <span className="text-muted-foreground"> (now {names[matches.indexOf(value)]})</span>}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </li>
          );
        })}
      </ul>
      <label className="mt-5 flex w-fit cursor-pointer items-center gap-3 text-sm">
        <Checkbox checked={hasNames} onCheckedChange={onHasNamesChange} />
        The first row has the names of the columns
      </label>
    </>
  );
}
