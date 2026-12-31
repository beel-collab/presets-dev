"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Sparkline } from "@/components/presets/sparkline";

const weeks = [
  [18, 24, 21, 30, 26, 12, 9],
  [22, 28, 35, 31, 40, 17, 14],
  [30, 26, 33, 44, 47, null, null],
];

export default function SparklineLive() {
  const [week, setWeek] = useState(0);

  return (
    <div className="flex items-center gap-4 text-sm">
      <span className="whitespace-nowrap text-muted-foreground">Week {week + 1}</span>
      <Sparkline label={`Messages in week ${week + 1}`} values={weeks[week]} last className="h-8 w-24 sm:w-32" />
      <Button size="sm" variant="secondary" onClick={() => setWeek((week + 1) % weeks.length)}>
        Next week
      </Button>
    </div>
  );
}
