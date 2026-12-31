"use client";

import { type ReactNode, useState } from "react";
import { BarChart } from "@/components/presets/bar-chart";
import { CopyButton } from "@/components/presets/copy-button";
import { LineChart } from "@/components/presets/line-chart";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";
import { cn } from "@/lib/utils";

export type DataView = "bars" | "line" | "table";

export interface DataColumn {
  name: string;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
}

export interface DataResult {
  /** What the numbers are, such as "Money taken, average week". */
  title: string;
  /** The first column has the names, all others have numbers. */
  columns: DataColumn[];
  rows: [string, ...(number | null)[]][];
  /** What fits best. "line" is for one row of numbers over time. */
  view?: DataView;
  /** The name of the row that answers the question. Its bar stands out. */
  highlight?: string;
}

const icons: Record<DataView, ReactNode> = {
  bars: <Icon path="M5 20v-8M12 20V4m7 16v-5" />,
  line: <Icon path="m3 17 6-6 4 3 8-9" />,
  table: <Icon path="M3 5h18v14H3zM3 10h18M9 10v9" />,
};

/** The numbers as a chart, and one press away as a table. */
export function DataResultView({ result: { title, columns, rows, view = "bars", highlight }, locale }: { result: DataResult; locale: string }) {
  const numbers = columns.slice(1);
  const views = (["bars", "line", "table"] as const).filter((one) => rows.length > 1 && (one !== "line" || (numbers.length === 1 && (view === "line" || rows.length > 6))));
  const [chosen, setChosen] = useState<DataView>();
  const shown = chosen && views.includes(chosen) ? chosen : views.includes(view) ? view : "table";
  const write = (value: number | null, index: number) => (value === null ? "No number" : new Intl.NumberFormat(locale, numbers[index]?.format).format(value));

  if (rows.length === 0) return <p className="rounded-xl bg-muted px-4 py-10 text-center text-sm text-pretty text-muted-foreground">There are no numbers for this question. Try to ask it in another way.</p>;
  const long = rows.length > 10 || rows.some(([name]) => name.length > 12);
  // Seven short names, such as the days, all have room on a phone when they are a little smaller.
  const isWeek = rows.length === 7 && rows.every(([name]) => name.length <= 3);
  return (
    <figure className="min-w-0">
      <figcaption className="mb-4 flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-2 text-sm">
        <span className="min-w-0 flex-1 basis-24 font-medium text-balance">{title}</span>
        <span className="ms-auto flex items-center gap-1">
          <CopyButton
            variant="ghost"
            size="icon"
            aria-label="Copy the numbers"
            className="text-muted-foreground"
            // With tabs between the columns it can be pasted into a spreadsheet.
            value={[columns.map(({ name }) => name), ...rows].map((row) => row.map((value) => value ?? "").join("\t")).join("\n")}
          />
          {views.length > 1 && (
            <SegmentedControl
              aria-label="Show as"
              iconOnly
              options={views.map((value) => ({ value, label: { bars: "Bars", line: "Line", table: "Table" }[value], icon: icons[value] }))}
              value={shown}
              onValueChange={setChosen}
            />
          )}
        </span>
      </figcaption>
      {shown === "table" ? (
        <div className="max-h-96 overflow-y-auto rounded-xl border">
          <Table label={title}>
            <TableHeader>
              <TableRow>
                {columns.map(({ name }, index) => (
                  <TableHead key={name} align={index ? "end" : "start"}>
                    {name}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(([name, ...values], index) => (
                <TableRow key={`${index} ${name}`}>
                  <TableCell>{name}</TableCell>
                  {values.map((value, at) => (
                    <TableCell key={at} align="end">
                      {write(value, at)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : shown === "line" ? (
        <LineChart label={title} locale={locale} format={numbers[0].format} data={rows.map(([label, value]) => ({ label, value }))} className="h-64" />
      ) : (
        <BarChart
          label={title}
          locale={locale}
          format={numbers[0]?.format}
          highlight={highlight}
          horizontal={long}
          series={numbers.length > 1 ? numbers.map(({ name }) => name) : undefined}
          data={rows.map(([label, ...value]) => ({ label, value }))}
          className={cn(!long && "h-64", isWeek && "@max-md:[&_.line-clamp-2]:block! @max-md:[&_.line-clamp-2]:text-xs @max-md:[&_.line-clamp-2]:whitespace-nowrap")}
        />
      )}
    </figure>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
