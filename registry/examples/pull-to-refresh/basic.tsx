"use client";

import { useState } from "react";
import { PullToRefresh } from "@/components/presets/pull-to-refresh";
import { cn } from "@/lib/utils";

const first = [
  { id: 1048, name: "Lumen Labs", items: "Team plan, 14 seats", total: "$280.00", time: "9:41" },
  { id: 1047, name: "Adams Software", items: "Team plan, 6 seats", total: "$120.00", time: "9:28" },
  { id: 1046, name: "Nordlys Studio", items: "40 hours of build time", total: "$80.00", time: "9:12" },
  { id: 1045, name: "Osborn Logistics", items: "Team plan, 22 seats", total: "$440.00", time: "8:55" },
  { id: 1044, name: "Fjord Bank", items: "Team plan, 60 seats", total: "$1,200.00", time: "8:40" },
  { id: 1043, name: "Berg Systems", items: "15 hours of build time", total: "$30.00", time: "8:31" },
];

// Stands in for your server. It has new payments the first two times.
const later = [
  [
    { id: 1050, name: "Shaw Health", items: "Team plan, 35 seats", total: "$700.00", time: "9:52" },
    { id: 1049, name: "Duarte Digital", items: "2 more seats", total: "$40.00", time: "9:47" },
  ],
  [{ id: 1051, name: "Harbor Finance", items: "Team plan, 48 seats", total: "$960.00", time: "10:03" }],
];
async function loadNewPayments(newest: number) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  return later.find((payments) => payments.every(({ id }) => id > newest)) ?? [];
}

export default function PullToRefreshBasic() {
  const [payments, setPayments] = useState(first);
  const [updated, setUpdated] = useState("Updated at 9:41");
  const [seen, setSeen] = useState(1048);

  return (
    <PullToRefresh
      title="Payments today"
      updated={updated}
      className="h-[27.5rem] max-w-md"
      onRefresh={async () => {
        const added = await loadNewPayments(payments[0].id);
        setSeen(payments[0].id);
        setPayments([...added, ...payments]);
        setUpdated("Updated just now");
        return added.length ? `${added.length} new ${added.length === 1 ? "payment" : "payments"}` : "Nothing new";
      }}
    >
      <ul className="divide-y px-4 text-sm">
        {payments.map(({ id, name, items, total, time }) => (
          <li key={id} className="flex items-start gap-4 py-3.5">
            <span className="w-10 shrink-0 text-muted-foreground tabular-nums">{time}</span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2">
                <span className="font-medium">{name}</span>
                <span className={cn("rounded-full bg-blue-soft px-2 text-xs leading-5 text-blue-ink", id <= seen && "hidden")}>New</span>
                <span className="ms-auto tabular-nums">{total}</span>
              </p>
              <p className="text-pretty text-muted-foreground">{items}</p>
            </div>
          </li>
        ))}
      </ul>
    </PullToRefresh>
  );
}
