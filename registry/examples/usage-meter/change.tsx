"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { UsageMeter } from "@/components/presets/usage-meter";

const all = [
  { label: "Old backups", value: 31 },
  { label: "Uploads", value: 38 },
  { label: "Build files", value: 26 },
];

export default function UsageMeterChange() {
  const [parts, setParts] = useState(all);
  const cleaned = parts[0].value === 0;
  return (
    <UsageMeter
      className="max-w-md"
      label="Storage"
      limit={100}
      parts={parts}
      format={{ style: "unit", unit: "gigabyte" }}
      action={
        <Button size="sm" variant="secondary" onClick={() => setParts(cleaned ? all : [{ ...all[0], value: 0 }, ...all.slice(1)])}>
          {cleaned ? "Bring them back" : "Delete old backups"}
        </Button>
      }
    />
  );
}
