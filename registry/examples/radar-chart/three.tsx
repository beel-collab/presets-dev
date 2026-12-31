"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { RadarChart } from "@/components/presets/radar-chart";

const measures = ["Easy to use", "Support", "Price", "Speed", "Design", "Security", "Reports", "Mobile app"];
const answers = {
  "Small teams": [[4.6, 4.1, 3.2, 4.4, 4.5, 3.9, 2.8, 3.6], [3.4, 3.1, 4.7, 3.8, 3.0, 3.6, 3.3, 4.2], [4.0, 3.0, 4.0, 3.0, 3.8, 4.4, 4.3, 2.4]],
  "Large teams": [[3.9, 4.6, 3.8, 4.1, 4.2, 4.7, 3.9, 3.1], [2.7, 2.6, 4.4, 3.2, 2.8, 2.9, 2.5, 3.9], [3.6, 3.9, 3.3, 3.4, 3.5, 4.6, 4.8, 2.9]],
};
type Group = keyof typeof answers;

export default function RadarChartThree() {
  const [group, setGroup] = useState<Group>("Small teams");

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div role="group" aria-label="Who answered" className="flex gap-1">
        {(Object.keys(answers) as Group[]).map((name) => (
          <Button key={name} size="sm" variant={name === group ? "secondary" : "ghost"} aria-pressed={name === group} onClick={() => setGroup(name)}>
            {name}
          </Button>
        ))}
      </div>
      <RadarChart
        label={`Average rating by ${group.toLowerCase()}`}
        data={measures.map((label, index) => ({ label, values: answers[group].map((values) => values[index]) }))}
        series={["Presets", "Polar Cloud", "Paperplane"]}
        max={5}
        format={{ minimumFractionDigits: 1 }}
      />
    </div>
  );
}
