"use client";

import { useRef } from "react";
import { type NestedColumn, type NestedRow, NestedTable } from "@/components/presets/nested-table";

interface Region extends NestedRow {
  name: string;
  teams: number;
}

const columns: NestedColumn<Region>[] = [
  { id: "name", header: "Region", cell: ({ name }) => name },
  { id: "teams", header: "Teams", align: "end", cell: ({ teams }) => teams.toLocaleString("en-US"), sortBy: ({ teams }) => teams },
];

export default function NestedTableLater() {
  const tries = useRef(0);

  // Replace with a call to your server. The first one for Asia fails here.
  async function loadCountries({ id }: Region): Promise<Region[]> {
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (id === "asia" && !tries.current++) throw new Error("No connection");
    return id === "europe"
      ? [
          { id: "germany", name: "Germany", teams: 812 },
          { id: "norway", name: "Norway", teams: 428 },
        ]
      : [{ id: "japan", name: "Japan", teams: 951 }];
  }

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <NestedTable
        label="Teams by region"
        columns={columns}
        getName={({ name }) => name}
        loadChildren={loadCountries}
        rows={[
          { id: "europe", name: "Europe", teams: 1240, hasChildren: true },
          { id: "asia", name: "Asia", teams: 951, hasChildren: true },
        ]}
      />
    </div>
  );
}
