"use client";

import { type ComponentProps, type CSSProperties, type ReactNode, useId, useState } from "react";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

export interface MatrixPlan {
  name: string;
  /** Below the name, such as "$12 per person". */
  price?: ReactNode;
  /** A small button or link to choose this plan. */
  action?: ReactNode;
}

export interface MatrixGroup {
  title: string;
  /** One value for each plan, in the same order. true and false show a check and a dash. */
  rows: { label: string; hint?: string; values: (string | boolean)[] }[];
  /** Starts closed. */
  closed?: boolean;
}

export interface PlanMatrixProps extends Omit<ComponentProps<"div">, "children"> {
  /** What the table compares, such as "Plans". Screen readers say it. */
  label: string;
  plans: MatrixPlan[];
  groups: MatrixGroup[];
  /** The name of the plan with a color behind it. */
  highlight?: string;
  /** Says why that plan has a color, such as "Most chosen" or "Your plan". */
  highlightLabel?: string;
}

const columns =
  "grid grid-cols-[repeat(var(--plans),minmax(0,1fr))] px-3 @xl:grid-cols-[minmax(0,1.5fr)_repeat(var(--plans),minmax(0,1fr))] @xl:px-4";
// On a phone the name of a feature stands above its values, so all plans fit.
const first = "col-span-full text-start @xl:col-span-1";
const folding =
  "h-auto overflow-clip transition-[height,visibility] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] [interpolate-size:allow-keywords] data-folded:invisible data-folded:h-0 motion-reduce:transition-none";

export function PlanMatrix({ label, plans, groups, highlight, highlightLabel, className, style, ...props }: PlanMatrixProps) {
  const id = useId();
  const [onlyDifferent, setOnlyDifferent] = useState(false);
  const [closed, setClosed] = useState(() => new Set(groups.filter((group) => group.closed).map(({ title }) => title)));
  const tinted = plans.findIndex(({ name }) => name === highlight);
  const isShown = ({ values }: MatrixGroup["rows"][number]) => !onlyDifferent || values.some((value) => value !== values[0]);

  function toggle(title: string) {
    const next = new Set(closed);
    if (!next.delete(title)) next.add(title);
    setClosed(next);
  }

  return (
    <div
      data-slot="plan-matrix"
      className={cn("@container w-full rounded-2xl border border-transparent bg-card shadow-(--shadow-box) text-sm", className)}
      style={{ "--plans": plans.length, ...style } as CSSProperties}
      {...props}
    >
      <div className="relative pb-3">
        {tinted >= 0 && (
          // On a phone the features stand between the values and would run over the color. There only the plan at the top has it, and it stays in view.
          <div aria-hidden="true" className={cn(columns, "absolute inset-x-0 top-2 bottom-3 hidden @xl:grid")}>
            <div className="rounded-xl bg-chosen/50" style={{ gridColumnStart: tinted + 2 }} />
          </div>
        )}
        {/* The roles are written out because browsers drop them when a table is laid out as a grid. */}
        <table role="table" aria-label={label} className="relative block">
          {/* With a sticky site header above it, set --header-height on a parent, such as 3.5rem. */}
          <thead role="rowgroup" className="sticky top-(--header-height,0px) z-10 block rounded-t-2xl border-b bg-card pt-2">
            <tr role="row" className={columns}>
              <td role="cell" className={cn(first, "flex items-center gap-2.5 py-3 @xl:items-end @xl:py-4 @xl:ps-2")}>
                <Switch id={id} checked={onlyDifferent} onCheckedChange={setOnlyDifferent} />
                <label htmlFor={id} className="cursor-pointer select-none">
                  Only differences
                </label>
              </td>
              {plans.map(({ name, price, action }, index) => (
                <th
                  key={name}
                  role="columnheader"
                  scope="col"
                  className={cn("flex min-w-0 flex-col items-center px-1 pt-3 pb-4 text-center font-normal wrap-anywhere @max-xl:mb-2 @xl:pt-4", index === tinted && "rounded-t-xl bg-chosen/50 @max-xl:rounded-xl")}
                >
                  {highlightLabel && tinted >= 0 && (
                    <span className="mb-1.5 flex h-5 items-center text-xs font-medium whitespace-nowrap">
                      {index === tinted && <span className="rounded-full bg-card px-2 leading-5">{highlightLabel}</span>}
                    </span>
                  )}
                  <span className="text-base font-semibold">{name}</span>
                  {price && <span className="max-w-28 text-balance text-muted-foreground">{price}</span>}
                  {action && <span className="mt-auto pt-3">{action}</span>}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map(({ title, rows }) => {
            const shown = rows.filter(isShown);
            const isOpen = !closed.has(title);
            return (
              <tbody key={title} role="rowgroup" className="block">
                <tr role="row" data-folded={shown.length === 0 || undefined} className={folding}>
                  <th role="rowheader" scope="rowgroup" className="block px-3 pt-3 @xl:px-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggle(title)}
                      className="flex h-10 pointer-coarse:h-11 w-full cursor-pointer items-center gap-2 rounded-md text-start font-semibold outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2 @xl:ps-2"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className={cn("size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none", !isOpen && "-rotate-90 rtl:rotate-90")}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                      {title}
                      {!isOpen && <span className="font-normal text-muted-foreground tabular-nums">{shown.length}</span>}
                    </button>
                  </th>
                </tr>
                {rows.map((row) => (
                  <tr key={row.label} role="row" data-folded={!isOpen || !isShown(row) || undefined} className={cn(columns, folding, "items-center")}>
                    <th role="rowheader" scope="row" className={cn(first, "border-t pt-3 font-medium text-pretty @xl:self-stretch @xl:font-normal @xl:py-3 @xl:ps-8 @xl:pe-4")}>
                      {row.label}
                      {row.hint && <span className="block font-normal text-muted-foreground">{row.hint}</span>}
                    </th>
                    {plans.map(({ name }, index) => (
                      <td
                        key={name}
                        role="cell"
                        className={cn("flex items-center justify-center px-1 py-1.5 text-center wrap-anywhere @max-xl:mt-1 @max-xl:mb-2 @xl:self-stretch @xl:border-t @xl:py-3", index === tinted && "font-medium @max-xl:font-semibold")}
                      >
                        <Answer value={row.values[index] ?? false} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
      <p role="status" className="sr-only">
        {onlyDifferent && "Features that are the same in all plans are hidden."}
      </p>
    </div>
  );
}

function Answer({ value }: { value: string | boolean }) {
  if (typeof value === "string") return value;
  return (
    <>
      <svg
        viewBox="0 0 24 24"
        className={cn("size-5 shrink-0", !value && "text-muted-foreground")}
        fill="none"
        stroke="currentColor"
        strokeWidth={value ? 2.5 : 2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={value ? "m5 12.5 4.5 4.5L19 7.5" : "M8 12h8"} />
      </svg>
      <span className="sr-only">{value ? "Yes" : "No"}</span>
    </>
  );
}
