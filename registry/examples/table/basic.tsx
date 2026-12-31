"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";

const projects = [
  { name: "Website", owner: "Maya", status: "Live", hours: 42 },
  { name: "Mobile app", owner: "Jonas", status: "In progress", hours: 118 },
  { name: "Billing", owner: "Paige", status: "Late", hours: 27 },
  { name: "Help center", owner: "Sam", status: "In progress", hours: 9 },
] as const;
const colors = { Live: "green", "In progress": "blue", Late: "destructive" } as const;
type Column = "name" | "owner" | "hours";

export default function TableBasic() {
  const [sort, setSort] = useState<{ by: Column; descending: boolean }>({ by: "hours", descending: true });

  const rows = projects.toSorted((a, b) => {
    const [x, y] = [a[sort.by], b[sort.by]];
    const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
    return sort.descending ? -order : order;
  });

  // A second press on the same column turns the order around.
  const sortBy = (by: Column) => ({
    sort: sort.by !== by ? ("none" as const) : sort.descending ? ("descending" as const) : ("ascending" as const),
    onSort: () => setSort({ by, descending: sort.by === by && !sort.descending }),
  });

  return (
    <div className="w-full max-w-2xl rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <Table label="Projects">
        <TableHeader>
          <TableRow>
            <TableHead {...sortBy("name")}>Project</TableHead>
            <TableHead className="max-sm:hidden" {...sortBy("owner")}>Owner</TableHead>
            <TableHead>Status</TableHead>
            <TableHead align="end" {...sortBy("hours")}>
              Hours
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((project) => (
            <TableRow key={project.name}>
              <TableCell className="font-medium">
                {project.name}
                {/* On a phone the owner has no column, so the name stands here. */}
                <span className="block text-xs font-normal text-muted-foreground sm:hidden">{project.owner}</span>
              </TableCell>
              <TableCell className="max-sm:hidden">
                <span className="flex items-center gap-2">
                  <Avatar name={project.owner} size="sm" aria-hidden="true" />
                  {project.owner}
                </span>
              </TableCell>
              <TableCell>
                <Badge variant={colors[project.status]}>{project.status}</Badge>
              </TableCell>
              <TableCell align="end">{project.hours}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
