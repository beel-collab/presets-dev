"use client";

import { useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { type DataColumn, DataTable } from "@/components/presets/data-table";

type Status = "new" | "packed" | "sent" | "returned";
interface Order {
  id: string;
  customer: string;
  status: Status;
  items: number;
  weight: number;
  city: string;
  carrier: string;
  ordered: string;
  total: number;
}

const statuses = { new: ["New", "blue"], packed: ["Packed", "yellow"], sent: ["Sent", "green"], returned: ["Returned", "pink"] } as const;
const euro = new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR" });

// Sample content. Replace it with your own rows.
const names = ["Lena Hoff", "Owen Adams", "Paige Nash", "Sam Ortiz", "Jonas Weber", "Maya Lind", "Clara Novak", "Hugo Dahl", "Nora Quinn", "Leo Rossi"];
const cities = ["Berlin", "Porto", "Vienna", "Malmö", "Lyon", "Prague", "Galway"];
const start: Order[] = Array.from({ length: 46 }, (_, index) => {
  const items = 1 + ((index * 5) % 7);
  return {
    id: String(20418 - index * 3),
    customer: names[(index * 7) % names.length],
    status: (["new", "sent", "packed", "sent", "new", "sent", "returned", "sent"] as const)[index % 8],
    items,
    weight: Math.round(items * (4 + (index % 5) * 3)) / 10,
    city: cities[(index * 3) % cities.length],
    carrier: ["Post", "Courier", "Pickup"][(index * 2) % 3],
    ordered: `2026-12-${String(22 - Math.floor(index / 3)).padStart(2, "0")}`,
    total: items * (18 + ((index * 13) % 40)) + 0.9,
  };
});

const columns: DataColumn<Order>[] = [
  { id: "id", header: "Order", width: 100, cell: ({ id }) => <span className="font-medium tabular-nums">#{id}</span> },
  { id: "customer", header: "Customer", width: 170 },
  {
    id: "status",
    header: "Status",
    type: "options",
    options: Object.entries(statuses).map(([value, [label]]) => ({ value, label })),
    width: 120,
    cell: ({ status }) => <Badge variant={statuses[status][1]}>{statuses[status][0]}</Badge>,
  },
  { id: "items", header: "Items", type: "number", width: 100 },
  { id: "weight", header: "Weight", type: "number", unit: "kg", width: 110, cell: ({ weight }) => `${weight} kg` },
  { id: "city", header: "City", type: "options", width: 140 },
  { id: "carrier", header: "Carrier", type: "options", width: 130 },
  { id: "ordered", header: "Ordered", type: "date", width: 150 },
  { id: "total", header: "Total", type: "number", unit: "€", width: 120, cell: ({ total }) => euro.format(total) },
];

export default function DataTableGroups() {
  const [orders, setOrders] = useState(start);

  return (
    <DataTable
      label="Orders"
      columns={columns}
      rows={orders}
      defaultView={{ groupBy: "status", sort: { column: "ordered", descending: true }, left: ["id"], right: ["total"] }}
      className="max-h-125"
      actions={({ ids, clear }) => (
        <Button
          size="sm"
          onClick={() => {
            // Replace with a call to your server.
            setOrders(orders.map((order) => (ids.includes(order.id) ? { ...order, status: "sent" } : order)));
            clear();
          }}
        >
          Mark as sent
        </Button>
      )}
    />
  );
}
