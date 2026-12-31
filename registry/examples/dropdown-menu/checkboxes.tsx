"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import {
  DropdownMenu,
  DropdownMenuCheckbox,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/presets/dropdown-menu";

const columns = ["Status", "Owner", "Due date"];

export default function DropdownMenuCheckboxes() {
  const [shown, setShown] = useState(["Status", "Owner"]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="secondary" />}>Columns ({shown.length})</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Show in the table</DropdownMenuLabel>
          {columns.map((column) => (
            <DropdownMenuCheckbox
              key={column}
              checked={shown.includes(column)}
              onCheckedChange={(checked) =>
                setShown(checked ? [...shown, column] : shown.filter((name) => name !== column))
              }
            >
              {column}
            </DropdownMenuCheckbox>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
