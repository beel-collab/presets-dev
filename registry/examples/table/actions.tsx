"use client";

import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/presets/table";

const members = [
  { name: "Maya Lind", role: "Admin", status: "Active" },
  { name: "Jonas Weber", role: "Editor", status: "Active" },
  { name: "Paige Nash", role: "Viewer", status: "Invited" },
];

export default function TableActions() {
  return (
    <div className="w-full rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <Table label="Team members">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.name}>
              <TableCell>
                <span className="flex items-center gap-3 font-medium">
                  <Avatar name={member.name} size="sm" aria-hidden="true" />
                  {member.name}
                </span>
              </TableCell>
              <TableCell className="text-muted-foreground">{member.role}</TableCell>
              <TableCell>
                <Badge variant={member.status === "Active" ? "green" : "yellow"}>{member.status}</Badge>
              </TableCell>
              <TableCell align="end">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon" className="size-8" aria-label={`Actions for ${member.name}`} />}
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <circle cx="5" cy="12" r="1.75" />
                      <circle cx="12" cy="12" r="1.75" />
                      <circle cx="19" cy="12" r="1.75" />
                    </svg>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Change role</DropdownMenuItem>
                    <DropdownMenuItem variant="destructive">Remove</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
