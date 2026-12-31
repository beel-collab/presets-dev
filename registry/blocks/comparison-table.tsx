"use client";

import { type CSSProperties, type ReactNode, useId, useState } from "react";
import { buttonVariants } from "@/components/presets/button-variants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

export type Value = string | boolean;

export interface ComparisonGroup {
  title: string;
  /** Each row has one value for each name, in the same order. true and false are yes and no. */
  rows: { label: string; values: Value[] }[];
}

export interface ComparisonTableProps {
  title: string;
  /** What you are best at, and where others are better. */
  text?: ReactNode;
  /** You come first, then two or three others. */
  names: string[];
  groups: ComparisonGroup[];
  /** Where the facts are from, and when you checked them. */
  source?: string;
  /** What people do next. */
  action?: { label: string; href: string };
}

// With less room, only two columns fit: you, and the one that people choose in the header.
const columns = "grid grid-cols-2 @2xl:grid-cols-[1.55fr_repeat(var(--count),1fr)]";
const ours = "@2xl:bg-chosen/40 @2xl:px-4 @4xl:px-5";

export function ComparisonTable({ title, text, names, groups, source, action }: ComparisonTableProps) {
  const titleId = useId();
  const [chosen, setChosen] = useState(1);
  const [onlyDifferent, setOnlyDifferent] = useState(false);
  const switchId = useId();

  /** Hides rows where all columns in view say the same: two on a phone, every one on a wide screen. */
  const fold = (rows: { values: Value[] }[]) =>
    onlyDifferent &&
    cn(rows.every(({ values }) => values[0] === values[chosen]) && "@max-2xl:invisible @max-2xl:h-0", rows.every(({ values }) => values.every((value) => value === values[0])) && "@2xl:invisible @2xl:h-0");
  const row = cn(columns, "h-auto overflow-clip transition-[height,visibility] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] [interpolate-size:allow-keywords] motion-reduce:transition-none");
  const other = (index: number) => cn("px-4 transition-opacity duration-200 @2xl:px-3 @4xl:px-4 motion-reduce:transition-none @max-2xl:starting:opacity-0", index !== chosen && "@max-2xl:hidden");

  return (
    <section aria-labelledby={titleId} className="@container w-full px-4 py-16 @3xl:py-20">
      <div className="mx-auto max-w-6xl">
        <h2 id={titleId} className="max-w-xl text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
          {title}
        </h2>
        {text && <p className="mt-3 max-w-lg text-lg text-pretty text-muted-foreground">{text}</p>}
        <div className="mt-8 flex items-center gap-3 text-sm @2xl:mt-10">
          <Switch id={switchId} checked={onlyDifferent} onCheckedChange={setOnlyDifferent} />
          <label htmlFor={switchId} className="cursor-pointer py-1 select-none">
            Only show differences
          </label>
        </div>

        {/* The roles are written out because browsers drop them when a table is laid out as a grid. */}
        <table role="table" aria-labelledby={titleId} className="mt-4 block text-sm @2xl:mt-6 @2xl:text-sm @4xl:text-base" style={{ "--count": names.length } as CSSProperties}>
          {/* With a sticky site header above it, set --header-height on a parent, such as 3.5rem. */}
          <thead role="rowgroup" className="sticky top-(--header-height,0px) z-10 block border-b bg-background">
            <tr role="row" className={cn(columns, "items-stretch")}>
              <td role="cell" className="@max-2xl:hidden" />
              {names.map((name, index) => (
                <th
                  key={name}
                  role="columnheader"
                  scope="col"
                  className={cn(
                    "flex min-w-0 items-center py-4 text-left text-lg font-medium wrap-anywhere",
                    index === 0 ? cn(ours, "font-semibold @2xl:rounded-t-2xl @2xl:py-4") : "px-3 text-muted-foreground @max-2xl:hidden @4xl:px-4",
                  )}
                >
                  {name}
                </th>
              ))}
              <th role="columnheader" scope="col" className="flex min-w-0 items-center py-2 font-normal @2xl:hidden">
                <Select items={names.map((label, value) => ({ label, value }))} value={chosen} onValueChange={(value) => value !== null && setChosen(value)}>
                  <SelectTrigger aria-label="Compare with" className="h-10 pointer-coarse:h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {names.slice(1).map((name, index) => (
                      <SelectItem key={name} value={index + 1} className="py-2.5">
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </th>
            </tr>
          </thead>

          {groups.map((group) => (
            <tbody key={group.title} role="rowgroup" className="group/part block">
              <tr role="row" className={cn(row, fold(group.rows))}>
                <th role="rowheader" scope="rowgroup" className="col-span-2 border-b pt-10 pb-3 text-left text-base font-semibold @4xl:text-lg group-first-of-type/part:pt-5 @2xl:col-span-1">
                  {group.title}
                </th>
                {names.map((name, index) => (
                  <td key={name} role="cell" className={cn("border-b @max-2xl:hidden", index === 0 && ours)} />
                ))}
              </tr>
              {group.rows.map(({ label, values }) => (
                <tr key={label} role="row" className={cn(row, fold([{ values }]))}>
                  <th
                    role="rowheader"
                    scope="row"
                    className="col-span-2 pt-3.5 text-left font-normal text-pretty text-muted-foreground @2xl:col-span-1 @2xl:border-b @2xl:py-3.5 @2xl:pr-3"
                  >
                    {label}
                  </th>
                  {names.map((name, index) => (
                    <td
                      key={name}
                      role="cell"
                      className={cn(
                        "border-b pt-1.5 pb-3.5 text-pretty wrap-anywhere @2xl:pt-3.5",
                        index === 0 ? cn("pr-4 font-semibold", ours) : cn("text-muted-foreground", other(index)),
                      )}
                    >
                      <Answer value={values[index]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
          <tfoot className="block @max-2xl:hidden" aria-hidden="true">
            <tr className={columns}>
              <td />
              <td className={cn(ours, "h-5 rounded-b-2xl")} />
            </tr>
          </tfoot>
        </table>

        {(source || action) && (
          <div className="mt-8 flex flex-col items-start justify-between gap-5 @2xl:flex-row @2xl:items-center">
            <p className="text-sm text-pretty text-muted-foreground">{source}</p>
            {action && (
              <a href={action.href} className={cn(buttonVariants({ size: "lg" }), "@max-2xl:h-11 @max-2xl:w-full")}>
                {action.label}
              </a>
            )}
          </div>
        )}
        <p role="status" className="sr-only">
          {onlyDifferent && "Rows without a difference are hidden."}
        </p>
      </div>
    </section>
  );
}

function Answer({ value }: { value: Value }): ReactNode {
  if (typeof value === "string") return value;
  return (
    <>
      <svg
        viewBox="0 0 24 24"
        className={cn("size-5 rounded-full p-0.75", value ? "bg-green-soft text-green-ink" : "bg-muted text-muted-foreground")}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={value ? "m5 12.5 4.5 4.5L19 7.5" : "M6 12h12"} />
      </svg>
      <span className="sr-only">{value ? "Yes" : "No"}</span>
    </>
  );
}
