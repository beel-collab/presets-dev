"use client";

import { FeatureVoting, type VotingFeature } from "@/components/presets/feature-voting";

const features: VotingFeature[] = [
  { id: "report", title: "A report every Monday by email", votes: 46 },
  { id: "export", title: "Export to a spreadsheet", votes: 38, voted: true },
  { id: "logo", title: "Our own logo on invoices", votes: 21 },
];

export default function FeatureVotingShort() {
  return (
    <div className="w-full max-w-md">
      <h3 className="mb-4 font-semibold">Ideas from your team</h3>
      <FeatureVoting
        aria-label="Ideas from your team"
        features={features}
        // Stands in for your server.
        onVote={() => new Promise((resolve) => setTimeout(resolve, 400))}
      />
    </div>
  );
}
