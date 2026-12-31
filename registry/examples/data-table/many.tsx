"use client";

import { Badge } from "@/components/presets/badge";
import { type DataColumn, DataTable } from "@/components/presets/data-table";

interface Payment {
  id: string;
  from: string;
  state: "paid" | "waiting" | "failed";
  method: string;
  amount: number;
  day: string;
}

// Sample content. Replace it with your own rows.
const first = ["Lena", "Owen", "Paige", "Sam", "Jonas", "Maya", "Clara", "Hugo", "Nora", "Leo", "Abby"];
const last = ["Hoff", "Adams", "Nash", "Ortiz", "Weber", "Lind", "Novak", "Dahl", "Quinn", "Rossi", "Moore", "Costa", "King"];
const payments: Payment[] = Array.from({ length: 10_000 }, (_, index) => ({
  id: `P-${String(index + 1).padStart(5, "0")}`,
  from: `${first[index % first.length]} ${last[index % last.length]}`,
  state: index % 17 === 5 ? "failed" : index % 9 === 2 ? "waiting" : "paid",
  method: ["Card", "Bank transfer", "Direct debit"][(index * 7) % 3],
  amount: ((index * 7919) % 90_000) / 100 + 5,
  day: new Date(Date.UTC(2026, 11, 23) - Math.floor(index / 14) * 86_400_000).toISOString().slice(0, 10),
}));

const states = { paid: ["Paid", "green"], waiting: ["Waiting", "yellow"], failed: ["Failed", "destructive"] } as const;
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const columns: DataColumn<Payment>[] = [
  { id: "id", header: "Payment", width: 120, cell: ({ id }) => <span className="font-medium tabular-nums">{id}</span> },
  { id: "from", header: "From", width: 180 },
  {
    id: "state",
    header: "State",
    type: "options",
    options: Object.entries(states).map(([value, [label]]) => ({ value, label })),
    width: 120,
    cell: ({ state }) => <Badge variant={states[state][1]}>{states[state][0]}</Badge>,
  },
  { id: "method", header: "Method", type: "options", width: 150 },
  { id: "day", header: "Day", type: "date", width: 140 },
  { id: "amount", header: "Amount", type: "number", unit: "$", width: 130, cell: ({ amount }) => money.format(amount) },
];

export default function DataTableMany() {
  return <DataTable label="Payments" columns={columns} rows={payments} search className="max-h-130" />;
}
