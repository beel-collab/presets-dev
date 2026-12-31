"use client";

import { useState } from "react";
import { PivotTable } from "@/components/presets/pivot-table";
import { type PivotField, type PivotLayout, type PivotRow, type PivotValue, sumOf } from "@/components/presets/pivot-table-math";
import { SegmentedControl } from "@/components/presets/segmented-control";

// Sample content: the seats that a software company sold in two years. Income is for a whole year.
const dollars = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const;
const fields: PivotField[] = [
  { name: "Region" },
  { name: "Plan", order: ["Starter", "Team", "Business", "Enterprise"] },
  { name: "Quarter" },
  { name: "Paid by" },
  { name: "Seats", number: {} },
  { name: "Income", number: dollars },
];
const values: PivotValue[] = [
  { name: "Income", of: (rows) => sumOf(rows, "Income"), format: dollars },
  { name: "Seats", of: (rows) => sumOf(rows, "Seats") },
  { name: "Price per seat", of: (rows) => sumOf(rows, "Income") / sumOf(rows, "Seats"), format: { ...dollars, maximumFractionDigits: 2, minimumFractionDigits: 2 } },
];
const layout: PivotLayout = { rows: ["Region", "Plan"], columns: ["Quarter"], values: ["Income"] };
const regions = { Europe: 1, "North America": 0.65, Asia: 0.42 };
const plans = { Starter: [260, 120], Team: [410, 288], Business: [150, 480], Enterprise: [90, 720] };
const quarters = { Q1: 0.6, Q2: 0.75, Q3: 0.8, Q4: 1.1 };
const years = { "2025": 0.7, "2026": 1 };
type Year = keyof typeof years;
const rowsOf = (year: Year): PivotRow[] => Object.entries(regions).flatMap(([region, size], a) =>
  Object.entries(plans).flatMap(([plan, [count, price]], b) =>
    Object.entries(quarters).flatMap(([quarter, busy], c) =>
      ["Card", "Invoice"].flatMap((paid, d) => {
        // Asia started in April 2026, and nobody there has the largest plan yet.
        if (region === "Asia" && (year === "2025" || plan === "Enterprise" || quarter === "Q1")) return [];
        // Small plans are paid by card, and large ones mostly by invoice.
        const share = [0.9, 0.7, 0.35, 0.1][b];
        const sold = Math.round(count * size * busy * years[year] * (d ? 1 - share : share) * (1 + 0.12 * Math.sin(a * 5 + b * 3 + c * 2 + d)));
        return { Region: region, Plan: plan, Quarter: quarter, "Paid by": paid, Seats: sold, Income: sold * price };
      }),
    ),
  ),
);

export default function PivotTableBasic() {
  const [year, setYear] = useState<Year>("2026");

  return (
    <div className="flex w-full flex-col items-start gap-3 p-4 sm:p-5">
      <SegmentedControl aria-label="Year" value={year} onValueChange={setYear} options={(Object.keys(years) as Year[]).map((value) => ({ value, label: value }))} />
      <PivotTable title={`New seats ${year}`} rows={rowsOf(year)} fields={fields} values={values} defaultLayout={layout} />
    </div>
  );
}
