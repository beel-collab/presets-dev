"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { TextMorph } from "@/components/presets/text-morph";

const people = [
  { name: "Paige Nash", job: "Design" },
  { name: "Owen Adams", job: "Databases and speed" },
  { name: "Mira Solberg", job: "Hiring" },
];

export default function TextMorphFollow() {
  const [followed, setFollowed] = useState(["Owen Adams"]);

  return (
    <ul className="w-full max-w-sm divide-y">
      {people.map(({ name, job }) => {
        const isFollowed = followed.includes(name);
        return (
          <li key={name} className="flex items-center gap-3 py-3 text-sm">
            <Avatar name={name} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{name}</p>
              <p className="truncate text-muted-foreground">{job}</p>
            </div>
            <Button
              size="sm"
              variant={isFollowed ? "secondary" : "default"}
              aria-label={`${isFollowed ? "Following" : "Follow"} ${name}`}
              onClick={() => setFollowed(isFollowed ? followed.filter((other) => other !== name) : [...followed, name])}
            >
              <TextMorph>{isFollowed ? "Following" : "Follow"}</TextMorph>
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
