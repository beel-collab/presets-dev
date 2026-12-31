"use client";

import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { type DataColumn, DataTable } from "@/components/presets/data-table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { toast } from "@/components/presets/toast";

interface Customer {
  id: string;
  name: string;
  email: string;
  status: "active" | "trial" | "late" | "left";
  plan: "Free" | "Team" | "Business";
  spent: number;
  country: string;
  since: string;
}

// Sample content. Replace it with your own rows.
const list: [string, Customer["status"], Customer["plan"], number, string, string][] = [
  ["Lena Hoff", "active", "Business", 12480, "Germany", "2023-03-14"],
  ["Owen Adams", "active", "Team", 3260, "United Kingdom", "2024-01-09"],
  ["Paige Nash", "trial", "Free", 0, "Australia", "2026-12-11"],
  ["Sam Ortiz", "late", "Team", 1840, "Mexico", "2024-08-22"],
  ["Jonas Weber", "active", "Business", 9720, "Austria", "2022-11-30"],
  ["Maya Lind", "active", "Team", 2915, "Sweden", "2025-02-17"],
  ["Tom Becker", "left", "Free", 240, "Germany", "2023-06-05"],
  ["Abby Moore", "active", "Business", 15300, "United States", "2021-09-13"],
  ["Clara Novak", "trial", "Team", 0, "Czechia", "2026-12-02"],
  ["Daniel Costa", "active", "Team", 4105, "Portugal", "2024-04-26"],
  ["Ines Moreau", "late", "Business", 7650, "France", "2023-10-19"],
  ["Hugo Dahl", "active", "Free", 90, "Norway", "2025-07-08"],
  ["Nora Quinn", "active", "Team", 3580, "Ireland", "2024-05-31"],
  ["Leo Rossi", "left", "Team", 1220, "Italy", "2022-12-12"],
  ["Sara Kent", "active", "Business", 11040, "New Zealand", "2023-01-27"],
  ["Ben Carter", "trial", "Free", 0, "Canada", "2026-12-18"],
  ["Ella King", "active", "Team", 2370, "Ireland", "2025-03-04"],
  ["Mateo Silva", "active", "Free", 150, "Brazil", "2025-09-21"],
  ["Freya Holm", "late", "Team", 1995, "Denmark", "2024-10-02"],
  ["Adam Nowak", "active", "Business", 8430, "Poland", "2022-07-15"],
  ["Zoe Papas", "active", "Team", 2760, "Greece", "2025-01-20"],
  ["Ryan Sharp", "active", "Business", 13900, "United States", "2021-12-06"],
  ["Emma Vos", "trial", "Team", 0, "Netherlands", "2026-12-15"],
  ["Luca Meier", "active", "Free", 60, "Switzerland", "2025-11-11"],
];
const customers = list.map(([name, status, plan, spent, country, since]): Customer => ({ id: name, name, email: `${name.toLowerCase().replace(" ", ".")}@example.com`, status, plan, spent, country, since }));

const statuses = { active: ["Active", "green"], trial: ["Trial", "blue"], late: ["Unpaid", "orange"], left: ["Left", "secondary"] } as const;
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const columns: DataColumn<Customer>[] = [
  {
    id: "name",
    header: "Customer",
    width: 216,
    search: ({ email }) => email,
    cell: ({ name, email }) => (
      <span className="flex items-center gap-3">
        <Avatar name={name} size="sm" aria-hidden="true" />
        <span className="min-w-0">
          <span className="block truncate leading-5 font-medium">{name}</span>
          <span className="block truncate text-xs text-muted-foreground">{email}</span>
        </span>
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    type: "options",
    options: Object.entries(statuses).map(([value, [label]]) => ({ value, label })),
    width: 124,
    cell: ({ status }) => <Badge variant={statuses[status][1]}>{statuses[status][0]}</Badge>,
  },
  { id: "plan", header: "Plan", type: "options", options: ["Free", "Team", "Business"].map((plan) => ({ value: plan, label: plan })), width: 92 },
  { id: "spent", header: "Spent", type: "number", width: 110, cell: ({ spent }) => money.format(spent) },
  { id: "country", header: "Country", type: "options", width: 130 },
  { id: "since", header: "Joined", type: "date", width: 120 },
  {
    id: "actions",
    header: "Actions",
    type: "actions",
    width: 56,
    cell: ({ name }) => (
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8 text-muted-foreground" aria-label={`Actions for ${name}`} />}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.75" />
            <circle cx="12" cy="12" r="1.75" />
            <circle cx="19" cy="12" r="1.75" />
          </svg>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>Write an email</DropdownMenuItem>
          <DropdownMenuItem>Change plan</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];

export default function DataTableBasic() {
  return (
    <DataTable
      label="Customers"
      columns={columns}
      rows={customers}
      defaultView={{ sort: { column: "spent", descending: true }, left: ["name"], hidden: ["country"] }}
      search
      rowHeight={52}
      className="max-h-132"
      actions={({ count, ids, clear }) => (
        <>
          <Button
            size="sm"
            onClick={() => {
              // Replace with your own work on these ids.
              toast(`Email to ${count} ${count === 1 ? "customer" : "customers"}`, { description: ids.length > 3 ? `${ids.slice(0, 3).join(", ")} and ${ids.length - 3} more` : ids.join(", ") });
              clear();
            }}
          >
            Write an email
          </Button>
          <Button size="sm" variant="secondary">
            Export
          </Button>
        </>
      )}
    />
  );
}
