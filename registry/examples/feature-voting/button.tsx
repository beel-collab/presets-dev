"use client";

import { useState } from "react";
import { VoteButton } from "@/components/presets/feature-voting";

export default function FeatureVotingButton() {
  const [voted, setVoted] = useState(false);

  return (
    <article className="flex w-full max-w-md gap-4 rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <VoteButton feature="Repeat a task every week" votes={voted ? 89 : 88} voted={voted} onClick={() => setVoted(!voted)} />
      <div>
        <h3 className="font-semibold">Repeat a task every week</h3>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          I copy the same six tasks every Monday. I would like to write them once and choose the days.
        </p>
      </div>
    </article>
  );
}
