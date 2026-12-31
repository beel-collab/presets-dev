"use client";

import { DataGrid, type GridColumn, type GridRow } from "@/components/presets/data-grid";

const euro = new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

const columns: GridColumn[] = [
  { id: "service", header: "Service", width: 122 },
  { id: "budget", header: "Budget", type: "number", width: 92, format: (value) => euro.format(Number(value)), validate: (value) => (Number(value) < 0 ? "A budget cannot be below zero." : undefined) },
  { id: "status", header: "Status", type: "select", options: ["Running", "Slow", "Moving"], tints: { Running: "green", Slow: "orange", Moving: "blue" }, width: 116 },
  { id: "servers", header: "Servers", type: "number", width: 90 },
  { id: "alerts", header: "Alerts", type: "checkbox", width: 82 },
  { id: "note", header: "Note", width: 200 },
];

const services: GridRow[] = [
  { id: "1", service: "Search", budget: 860, servers: 4, status: "Slow", alerts: true, note: "Needs more memory" },
  { id: "2", service: "Web app", budget: 1240, servers: 6, status: "Running", alerts: true, note: null },
  { id: "3", service: "API", budget: 2100, servers: 12, status: "Running", alerts: true, note: null },
  { id: "4", service: "Old editor", budget: 95, servers: 1, status: "Moving", alerts: false, note: "Off on January 15" },
  { id: "5", service: "Billing", budget: 320, servers: 2, status: "Running", alerts: true, note: null },
  { id: "6", service: "Agents", budget: 3400, servers: 16, status: "Slow", alerts: true, note: "Twice as many runs" },
  { id: "7", service: "Emails", budget: 180, servers: 1, status: "Running", alerts: false, note: "Test emails only" },
  { id: "8", service: "Webhooks", budget: 240, servers: 3, status: "Running", alerts: true, note: null },
  { id: "9", service: "Files", budget: 410, servers: 0, status: "Moving", alerts: false, note: "Six new ones on Monday" },
];

export default function DataGridBasic() {
  // Save the changes in onRowsChange.
  return (
    <DataGrid
      className="max-w-4xl max-h-140"
      label="Services"
      columns={columns}
      defaultRows={services}
      defaultSelection={{ row: 1, column: 1, toRow: 4 }}
      newRow={() => ({ id: crypto.randomUUID(), service: null, budget: null, servers: null, status: null, alerts: false, note: null })}
    />
  );
}
