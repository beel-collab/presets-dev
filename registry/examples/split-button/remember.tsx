"use client";

import { useState } from "react";
import { SplitButton } from "@/components/presets/split-button";

const actions = [
  { id: "squash", label: "Squash and merge", description: "All 7 commits become one" },
  { id: "merge", label: "Merge", description: "Keeps all commits and adds one more" },
  { id: "rebase", label: "Rebase and merge", description: "Puts the 7 commits on top of main" },
];

export default function SplitButtonRemember() {
  // Save it in the profile of the person, so it is still there tomorrow.
  const [way, setWay] = useState("squash");
  const [state, setState] = useState<"open" | "merging" | "merged">("open");

  async function merge() {
    setState("merging");
    // Stands in for your server.
    await new Promise((done) => setTimeout(done, 1200));
    setState("merged");
  }

  return (
    <div className="flex w-full max-w-lg flex-wrap items-center justify-between gap-4 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <div>
        <h3 className="font-semibold">Faster search on small phones</h3>
        <p role="status" className="mt-1 text-sm text-muted-foreground">
          {state === "merged" ? "Merged into main" : "All 12 checks passed"}
        </p>
      </div>
      <SplitButton remember actions={actions} value={way} onValueChange={setWay} onRun={merge} loading={state === "merging"} disabled={state === "merged"} menuLabel="Ways to merge" />
    </div>
  );
}
