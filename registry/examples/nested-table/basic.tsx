"use client";

import { useState } from "react";
import { type NestedColumn, type NestedRow, NestedTable } from "@/components/presets/nested-table";
import { SegmentedControl } from "@/components/presets/segmented-control";

interface Cost extends NestedRow {
  name: string;
  planned: number;
  spent: number;
  children?: Cost[];
}

function group(id: string, name: string, children: Cost[]): Cost {
  const sum = (key: "planned" | "spent") => children.reduce((total, child) => total + child[key], 0);
  return { id, name, children, planned: sum("planned"), spent: sum("spent") };
}

// Sample content: planned and spent for each cost. The launch took three months, and December is the last one.
const amounts = {
  December: { live: [3200, 3480], previews: [240, 190], databases: [1100, 1049], storage: [480, 512], video: [950, 1210], ads: [1400, 0], audit: [350, 350] },
  "All months": { live: [8400, 8130], previews: [720, 610], databases: [3300, 2980], storage: [1320, 1290], video: [2800, 3060], ads: [2600, 1150], audit: [1050, 1050] },
};
type Time = keyof typeof amounts;

function costsOf(time: Time) {
  const cost = (id: keyof (typeof amounts)[Time], name: string): Cost => ({ id, name, planned: amounts[time][id][0], spent: amounts[time][id][1] });
  return [
    group("cloud", "Cloud", [group("servers", "Servers", [cost("live", "Live app"), cost("previews", "Previews")]), cost("databases", "Databases"), cost("storage", "Storage")]),
    group("marketing", "Marketing", [cost("video", "Launch video"), cost("ads", "Ads")]),
    cost("audit", "Security check"),
  ];
}

const euro = new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
/** On a phone the numbers stand under the name, so what is left is always in view. */
const Name = ({ name, planned, spent }: Cost) => (
  <span className="block max-sm:py-1.5">
    {name}
    <span className="block text-xs text-muted-foreground tabular-nums sm:hidden">
      {euro.format(spent)} of {euro.format(planned)}
    </span>
  </span>
);
const columns: NestedColumn<Cost>[] = [
  { id: "name", header: "Cost", cell: (cost) => <Name {...cost} />, sortBy: ({ name }) => name },
  { id: "planned", header: "Planned", align: "end", className: "max-sm:hidden", cell: ({ planned }) => euro.format(planned), sortBy: ({ planned }) => planned },
  { id: "spent", header: "Spent", align: "end", className: "max-sm:hidden", cell: ({ spent }) => euro.format(spent), sortBy: ({ spent }) => spent },
  { id: "left", header: "Left", align: "end", cell: ({ planned, spent }) => (planned < spent ? <span className="rounded-full bg-red-soft px-2 py-0.5 text-xs font-medium text-red-ink">{euro.format(spent - planned)} over</span> : euro.format(planned - spent)), sortBy: ({ planned, spent }) => planned - spent },
];

export default function NestedTableBasic() {
  const [selected, setSelected] = useState(["databases"]);
  const [time, setTime] = useState<Time>("December");

  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-4">
      <SegmentedControl aria-label="Time" value={time} onValueChange={setTime} options={(Object.keys(amounts) as Time[]).map((name) => ({ value: name, label: name }))} />
      <div className="w-full overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
        <NestedTable
          label={`Costs of the launch, ${time.toLowerCase()}`}
          columns={columns}
          rows={costsOf(time)}
          getName={({ name }) => name}
          defaultExpanded={["cloud"]}
          selectable
          selected={selected}
          onSelectedChange={setSelected}
        />
        <p role="status" className="border-t px-4 py-3 text-sm text-muted-foreground">
          {selected.length} {selected.length === 1 ? "cost" : "costs"} chosen
        </p>
      </div>
    </div>
  );
}
