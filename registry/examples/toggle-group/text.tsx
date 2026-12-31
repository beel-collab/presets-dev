"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/presets/toggle-group";

const days = [
  { value: "mon", label: "Mon" },
  { value: "tue", label: "Tue" },
  { value: "wed", label: "Wed" },
  { value: "thu", label: "Thu" },
  { value: "fri", label: "Fri" },
];

export default function ToggleGroupText() {
  const [saved, setSaved] = useState("");

  return (
    <form
      className="flex w-full max-w-xs flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const chosen = new FormData(event.currentTarget).getAll("days");
        setSaved(chosen.length ? `Open on ${chosen.length} ${chosen.length === 1 ? "day" : "days"}.` : "Closed all week.");
      }}
    >
      <p id="opening-days" className="text-sm leading-none font-medium">
        Open on
      </p>
      <ToggleGroup multiple name="days" defaultValue={["mon", "tue", "wed"]} aria-labelledby="opening-days" className="w-full">
        {days.map((day) => (
          <ToggleGroupItem key={day.value} value={day.value} className="flex-1">
            {day.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="secondary">
          Save days
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {saved}
        </p>
      </div>
    </form>
  );
}
