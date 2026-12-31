"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { RollingText } from "@/components/presets/rolling-text";

const boards = [
  [["#476", "Faster member search", "Building"], ["#479", "New date library", "Waiting"], ["#482", "Keep the cart", "Waiting"]],
  [["#476", "Faster member search", "Ready"], ["#479", "New date library", "Building"], ["#482", "Keep the cart", "Waiting"]],
  [["#479", "New date library", "Ready"], ["#482", "Keep the cart", "Building"], ["#485", "Fix the time zone", "Waiting"]],
];

export default function RollingTextBoard() {
  const [at, setAt] = useState(0);
  return (
    <div className="grid w-full max-w-md justify-items-center gap-5">
      <ul className="w-full divide-y rounded-2xl border border-transparent bg-card shadow-(--shadow-box) px-4 text-sm">
        {boards[at % boards.length].map((row, index) => (
          // The place in the list is the key, so a row rolls to the next build instead of being replaced.
          <li key={index} className="grid grid-cols-[3.5rem_1fr_auto] gap-2 sm:grid-cols-[5rem_1fr_auto] py-3.5">
            <RollingText className="justify-self-start font-medium">{row[0]}</RollingText>
            <RollingText className="justify-self-start text-muted-foreground">{row[1]}</RollingText>
            <RollingText className="font-medium">{row[2]}</RollingText>
          </li>
        ))}
      </ul>
      <Button variant="secondary" size="sm" onClick={() => setAt(at + 1)}>
        Next step
      </Button>
    </div>
  );
}
