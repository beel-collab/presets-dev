"use client";

import { useState } from "react";
import { TimeDial } from "@/components/presets/time-dial";

const cities = [
  { name: "New York", timeZone: "America/New_York" },
  { name: "Tokyo", timeZone: "Asia/Tokyo" },
];

export default function TimeDialNow() {
  const [moment, setMoment] = useState<string>();

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <TimeDial cities={cities} onValueChange={setMoment} />
      <p className="text-sm text-muted-foreground">{moment ? `Your app gets ${moment}` : "It follows the clock until you turn it."}</p>
    </div>
  );
}
