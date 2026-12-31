"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { FilterBar, type FilterField } from "@/components/presets/filter-bar";
import { Badge } from "@/components/presets/badge";
import { type Filter, matchesFilters } from "@/components/presets/filter-match";

const people = ["Lena Hoff", "Owen Adams", "Paige Nash"];
const fields: FilterField[] = [
  {
    id: "status",
    label: "Status",
    type: "options",
    options: [
      { value: "open", label: "Open" },
      { value: "paid", label: "Paid" },
      { value: "late", label: "Late" },
    ],
  },
  { id: "owner", label: "Owner", type: "options", options: people.map((name) => ({ value: name, label: name, icon: <Avatar name={name} className="size-4 text-[0.5rem]" /> })) },
  { id: "customer", label: "Customer", type: "text" },
  { id: "amount", label: "Amount", type: "number", unit: "EUR" },
  { id: "due", label: "Due", type: "date" },
];

const invoices = [
  { customer: "Nordlys Studio", owner: "Lena Hoff", status: "open", amount: 420, due: "2027-02-12" },
  { customer: "Fjord Bank", owner: "Owen Adams", status: "paid", amount: 1850, due: "2027-02-03" },
  { customer: "Quill Notes", owner: "Lena Hoff", status: "late", amount: 96, due: "2027-01-20" },
  { customer: "Shaw Health", owner: "Paige Nash", status: "open", amount: 730, due: "2027-02-28" },
  { customer: "Harbor Finance", owner: "Owen Adams", status: "late", amount: 1240, due: "2027-01-15" },
] as const;
const tints = { open: "blue", paid: "green", late: "destructive" } as const;
const day = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", timeZone: "UTC" });
const euro = new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export default function FilterBarBasic() {
  const [filters, setFilters] = useState<Filter[]>([{ field: "status", operator: "is", value: ["open", "late"] }]);
  const found = invoices.filter((invoice) => matchesFilters(filters, (field) => invoice[field as keyof typeof invoice]));

  return (
    <div className="w-full max-w-2xl">
      <FilterBar aria-label="Filter invoices" fields={fields} value={filters} onValueChange={setFilters}>
        <span role="status">
          {found.length} of {invoices.length} shown
        </span>
      </FilterBar>
      <ul className="mt-4 min-h-71 divide-y text-sm">
        {found.map((invoice) => (
          <li key={invoice.customer} className="flex h-12 items-center gap-3">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{invoice.customer}</span>
              <span className="block truncate text-xs text-muted-foreground">Looked after by {invoice.owner}</span>
            </span>
            <span className="w-16">
              <Badge variant={tints[invoice.status]} className="capitalize">
                {invoice.status}
              </Badge>
            </span>
            <span className="hidden w-14 text-muted-foreground sm:block">{day.format(new Date(invoice.due))}</span>
            <span className="w-16 text-right tabular-nums">{euro.format(invoice.amount)}</span>
          </li>
        ))}
        {!found.length && <li className="flex h-24 items-center justify-center text-muted-foreground">No invoices with these filters.</li>}
      </ul>
    </div>
  );
}
