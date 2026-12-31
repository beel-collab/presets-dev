"use client";

import { useRef, useState } from "react";
import { InlineConfirm } from "@/components/presets/inline-confirm";

export default function InlineConfirmList() {
  const [people, setPeople] = useState(["Owen Adams", "Paige Nash", "Jonas Weber"]);
  const tries = useRef(0);

  async function remove(name: string) {
    // Stands in for your server. The first try fails, so you can see what happens then.
    await new Promise((done) => setTimeout(done, 700));
    tries.current += 1;
    if (tries.current === 1) throw new Error();
    setPeople((now) => now.filter((other) => other !== name));
  }

  return (
    <ul className="w-full max-w-md divide-y text-sm">
      {people.map((name) => (
        <li key={name} className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2">
          <span className="font-medium">{name}</span>
          <InlineConfirm size="sm" variant="ghost" question={`Remove ${name.split(" ")[0]} from the team?`} confirm="Remove" problem="Not removed." onConfirm={() => remove(name)}>
            Remove
          </InlineConfirm>
        </li>
      ))}
    </ul>
  );
}
