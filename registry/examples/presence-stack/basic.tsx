"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { PresenceStack, type PresentPerson } from "@/components/presets/presence-stack";
import { photos } from "@/registry/examples/team/photos";

/** Closer to the face, because the circles are small. */

const everyone: PresentPerson[] = [
  { name: "Lena Hoff", src: photos.lena(160, 160) },
  { name: "Owen Adams" },
  { name: "Paige Nash", src: photos.paige(160, 160), away: true },
  { name: "Sam Ortiz", src: photos.sam(160, 160) },
  { name: "Holly Shaw" },
  { name: "Noah Lindqvist" },
];

export default function PresenceStackBasic() {
  // In your app, this list comes from your live connection.
  const [people, setPeople] = useState(everyone.slice(0, 4));
  const next = everyone.find(({ name }) => !people.some((person) => person.name === name));

  return (
    <div className="grid w-full max-w-lg grid-cols-1 justify-items-center gap-5">
      <Card className="w-full gap-3 p-4">
        <PresenceStack people={people} size="lg" />
        <h3 className="mt-2 text-xl font-semibold tracking-tight">Launch day, last details</h3>
        <p className="leading-6 text-pretty">The new editor goes live at 9. Lena writes the changelog, and Owen turns it on for one team in ten first. We still need somebody to watch the errors.</p>
      </Card>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="secondary" size="sm" disabled={!next} focusableWhenDisabled onClick={() => next && setPeople([...people, next])}>
          Someone joins
        </Button>
        <Button variant="secondary" size="sm" disabled={!people.length} focusableWhenDisabled onClick={() => setPeople(people.filter((_, index) => index !== Math.min(1, people.length - 1)))}>
          Someone leaves
        </Button>
        <Button variant="secondary" size="sm" disabled={!people.length} focusableWhenDisabled onClick={() => setPeople(people.map((person, index) => (index === 0 ? { ...person, away: !person.away } : person)))}>
          {people[0]?.away ? "First one is back" : "First one goes away"}
        </Button>
      </div>
    </div>
  );
}
