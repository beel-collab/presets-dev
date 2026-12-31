"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { ChipGroup } from "@/components/presets/chip-group";

const tickets = [
  { id: 412, title: "Invoice shows the wrong address", person: "Ines Duarte", status: "open" },
  { id: 409, title: "Cannot add a second seat", person: "Noah Lindqvist", status: "waiting" },
  { id: 405, title: "Export stops at 1,000 rows", person: "Holly Shaw", status: "open" },
  { id: 398, title: "Change the owner of a project", person: "Tomas Berg", status: "closed" },
  { id: 391, title: "Login link arrives late", person: "Alice Osborn", status: "closed" },
] as const;

const statuses = [
  { value: "open", label: "Open" },
  { value: "waiting", label: "Waiting" },
  { value: "closed", label: "Closed" },
].map((status) => ({ ...status, count: tickets.filter((ticket) => ticket.status === status.value).length }));

const tints = { open: "blue", waiting: "yellow", closed: "green" } as const;

export default function ChipGroupBasic() {
  const [chosen, setChosen] = useState<string[]>(["open", "waiting"]);
  const shown = tickets.filter((ticket) => chosen.length === 0 || chosen.includes(ticket.status));

  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-4 pt-4 pb-2">
      <ChipGroup aria-label="Status" options={statuses} value={chosen} onValueChange={setChosen} clearable />
      <ul className="mt-3 min-h-37 divide-y">
        {shown.map((ticket) => (
          <li key={ticket.id} className="flex min-h-11 items-center gap-3 py-1.5 text-sm">
            <Avatar name={ticket.person} size="sm" />
            <span className="min-w-0 flex-1 font-medium text-balance">{ticket.title}</span>
            <Badge variant={tints[ticket.status]}>{statuses.find(({ value }) => value === ticket.status)?.label}</Badge>
          </li>
        ))}
      </ul>
      <p role="status" className="sr-only">
        {shown.length} tickets
      </p>
    </div>
  );
}
