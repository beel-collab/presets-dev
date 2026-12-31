"use client";

import { Card, CardContent } from "@/components/presets/card";
import { TimeAgo } from "@/components/presets/time-ago";
import { minutes, useOpened } from "./sample";

const steps = [
  { title: "Van leaves for Berlin", by: "Planned", at: 17 * 60 },
  { title: "Label printed", by: "Sam Ortiz", at: -0.2 },
  { title: "Three boxes packed", by: "Paige Nash", at: -12 },
  { title: "Walnut top oiled", by: "Jonas Weber", at: -3 * 60 },
  { title: "Legs cut and sanded", by: "Jonas Weber", at: -26 * 60 },
  { title: "Order confirmed", by: "Lena Hoff", at: -9 * 24 * 60 },
];

export default function TimeAgoBasic() {
  const opened = useOpened();

  return (
    <Card className="w-full max-w-md">
      <CardContent>
        <h3 className="mb-3 font-semibold">Walnut desk, HS-20418</h3>
        <ul className="divide-y text-sm">
          {steps.map((step) => (
            <li key={step.title} className="flex items-baseline justify-between gap-4 py-2.5 last:pb-0">
              <div className="min-w-0">
                <p className="truncate font-medium">{step.title}</p>
                <p className="text-xs text-muted-foreground">{step.by}</p>
              </div>
              {opened && <TimeAgo date={opened + minutes(step.at)} className="text-xs text-muted-foreground" />}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
