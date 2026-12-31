"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Orbit } from "@/components/presets/orbit";

const people = [
  { name: "Lena Hoff", job: "Leads the project", ring: 0 },
  { name: "Owen Adams", job: "Builds the checkout", ring: 0 },
  { name: "Paige Nash", job: "Designs the screens", ring: 0 },
  { name: "Sam Ortiz", job: "Answers questions about tax", ring: 1 },
  { name: "Jonas Weber", job: "Writes the texts", ring: 1 },
  { name: "Mia Lund", job: "Tests it on phones", ring: 1 },
  { name: "Ryan Sharp", job: "Owns the payments API", ring: 1 },
  { name: "Ana Costa", job: "Tells our customers", ring: 1 },
];

export default function OrbitTeam() {
  const [name, setName] = useState("Paige Nash");

  return (
    <div className="flex w-full flex-col items-center gap-6 text-center">
      <Orbit
        aria-label="People on the new checkout"
        className="max-w-80"
        value={name}
        onValueChange={setName}
        center={<span className="text-xs leading-tight">New checkout</span>}
        items={people.map(({ name, ring }) => ({ value: name, label: name, ring, icon: <Avatar name={name} aria-hidden="true" className="size-full" /> }))}
      />
      <p aria-live="polite">
        <span className="block font-medium">{name}</span>
        <span className="text-sm text-muted-foreground">{people.find((person) => person.name === name)?.job}</span>
      </p>
    </div>
  );
}
