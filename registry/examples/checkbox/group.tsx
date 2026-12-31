"use client";

import { useState } from "react";
import { Checkbox, CheckboxGroup, CheckboxGroupLabel } from "@/components/presets/checkbox";

const columns = [
  { value: "name", label: "Name" },
  { value: "email", label: "Email" },
  { value: "role", label: "Role" },
];

export default function CheckboxGroupExample() {
  const [shown, setShown] = useState(["name", "email"]);

  return (
    <CheckboxGroup value={shown} onValueChange={setShown} allValues={columns.map((column) => column.value)}>
      <CheckboxGroupLabel>Columns to export</CheckboxGroupLabel>
      <label className="flex cursor-pointer items-center gap-3 text-sm">
        <Checkbox parent />
        All columns
      </label>
      {columns.map((column) => (
        <label key={column.value} className="ml-7 flex cursor-pointer items-center gap-3 text-sm">
          <Checkbox value={column.value} />
          {column.label}
        </label>
      ))}
    </CheckboxGroup>
  );
}
