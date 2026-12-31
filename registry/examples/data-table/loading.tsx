"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { type DataColumn, DataTable, type TableView } from "@/components/presets/data-table";
import { filterRows, searchRows, sortRows } from "@/components/presets/data-table-rows";

interface Ticket {
  id: string;
  subject: string;
  state: "open" | "waiting" | "solved";
  person: string;
  replies: number;
  opened: string;
}

const states = { open: ["Open", "blue"], waiting: ["Waiting", "yellow"], solved: ["Solved", "green"] } as const;
const people = ["Maya Lind", "Owen Adams", "Paige Nash", "Sam Ortiz"];

const columns: DataColumn<Ticket>[] = [
  { id: "subject", header: "Subject", width: 220, cell: ({ subject }) => <span className="font-medium">{subject}</span> },
  {
    id: "state",
    header: "State",
    type: "options",
    options: Object.entries(states).map(([value, [label]]) => ({ value, label })),
    width: 110,
    cell: ({ state }) => <Badge variant={states[state][1]}>{states[state][0]}</Badge>,
  },
  {
    id: "person",
    header: "With",
    type: "options",
    options: people.map((name) => ({ value: name, label: name })),
    width: 160,
    cell: ({ person }) => (
      <span className="flex items-center gap-2">
        <Avatar name={person} size="sm" aria-hidden="true" />
        <span className="truncate">{person}</span>
      </span>
    ),
  },
  { id: "replies", header: "Replies", type: "number", width: 96 },
  { id: "opened", header: "Opened", type: "date", width: 124 },
];

// A sample server. Replace it with a call to yours, that sorts and filters in the database.
const subjects = ["Cannot open the invoice", "Change the address", "Login code does not arrive", "Question about a plan", "Export stops halfway", "Paid the same bill twice", "Add a second workspace"];
const tickets: Ticket[] = Array.from({ length: 160 }, (_, index) => ({
  id: String(index),
  subject: subjects[(index * 3) % subjects.length],
  state: (["open", "solved", "waiting", "solved"] as const)[(index * 5) % 4],
  person: people[(index * 7 + (index >> 2)) % 4],
  replies: (index * 11) % 14,
  opened: new Date(Date.UTC(2026, 11, 23) - index * 7 * 3_600_000).toISOString().slice(0, 10),
}));
let hasFailed = false;
async function askServer({ sort, filters = [], query = "" }: TableView, from: number) {
  await new Promise((resolve) => setTimeout(resolve, 700));
  // Goes wrong once, to show what people see then.
  if (from === 80 && !hasFailed) {
    hasFailed = true;
    throw new Error("No connection");
  }
  const column = columns.find(({ id }) => id === sort?.column);
  const found = sortRows(searchRows(filterRows(tickets, columns, filters), columns, query, "en-US"), column, Boolean(sort?.descending), "en-US");
  return { rows: found.slice(from, from + 40), total: found.length };
}

export default function DataTableLoading() {
  const [view, setView] = useState<TableView>({ sort: { column: "opened", descending: true } });
  const [{ rows, total }, setData] = useState<{ rows: Ticket[]; total?: number }>({ rows: [] });

  return (
    <DataTable
      label="Tickets"
      columns={columns}
      rows={rows}
      total={total}
      hasMore={total === undefined || rows.length < total}
      serverSide
      search
      view={view}
      onViewChange={(next) => {
        setView(next);
        // Other rows are needed only when the sorting, a filter or the search changes.
        if (next.sort === view.sort && next.filters === view.filters && next.query === view.query) return;
        setData({ rows: [] });
      }}
      onLoadMore={async (signal) => {
        const next = await askServer(view, rows.length);
        if (!signal.aborted) setData((old) => ({ rows: [...old.rows, ...next.rows], total: next.total }));
      }}
      actions={({ clear }) => (
        // Send ids to your server, or, when there is an except, the filters and those ids.
        <Button size="sm" onClick={clear}>
          Mark as solved
        </Button>
      )}
      className="max-h-115"
    />
  );
}
