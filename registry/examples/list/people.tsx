"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { List, ListItem } from "@/components/presets/list";

export default function ListPeople() {
  const [asked, setAsked] = useState<string[]>([]);

  return (
    <List label="People who can review" className="max-w-md">
      {[["Mira Solberg", "Knows the dashboard, free now"], ["Paige Nash", "Knows billing, 2 open reviews"], ["Sam Ortiz", "Knows agents, 5 open reviews"]].map(([name, work]) => (
        <ListItem
          key={name}
          href={`#${name.toLowerCase().replace(" ", "-")}`}
          title={name}
          description={work}
          start={<Avatar name={name} aria-hidden="true" />}
          end={
            <Button variant="secondary" size="sm" disabled={asked.includes(name)} focusableWhenDisabled onClick={() => setAsked([...asked, name])}>
              {asked.includes(name) ? "Asked" : "Ask"}
              <span className="sr-only"> {name}</span>
            </Button>
          }
        />
      ))}
    </List>
  );
}
