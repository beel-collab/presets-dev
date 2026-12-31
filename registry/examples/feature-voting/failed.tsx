"use client";

import { FeatureVoting } from "@/components/presets/feature-voting";

export default function FeatureVotingFailed() {
  return (
    <FeatureVoting
      aria-label="Feature requests"
      className="max-w-md"
      features={[
        { id: "export", title: "Export to a spreadsheet", votes: 64 },
        { id: "print", title: "Print a whole project", votes: 27 },
      ]}
      // Stands in for a server that cannot save.
      onVote={() => new Promise((_, reject) => setTimeout(() => reject(new Error("offline")), 700))}
    />
  );
}
