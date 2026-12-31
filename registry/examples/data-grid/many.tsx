"use client";

import { DataGrid, type GridColumn, type GridRow } from "@/components/presets/data-grid";

const regions = ["Europe", "America", "Asia", "Africa"];
const columns: GridColumn[] = [
  { id: "server", header: "Server", readOnly: true, width: 104 },
  { id: "region", header: "Region", type: "select", options: regions, width: 104 },
  { id: "warn", header: "Warn at %", type: "number", width: 112 },
  { id: "stop", header: "Stop at %", type: "number", width: 120 },
];

const rows: GridRow[] = Array.from({ length: 10_000 }, (_, index) => ({
  id: `${index}`,
  server: `s-${String(index + 1).padStart(5, "0")}`,
  region: regions[index % regions.length],
  warn: 70 + ((index * 7) % 9),
  stop: 85 + ((index * 5) % 12),
}));

export default function DataGridMany() {
  return <DataGrid className="max-w-xl" label="Memory limits of the servers" columns={columns} defaultRows={rows} />;
}
