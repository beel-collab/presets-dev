"use client";

import { FeatureVoting, type VotingFeature } from "@/components/presets/feature-voting";

const features: VotingFeature[] = [
  { id: "calendar", title: "Show tasks in a calendar", text: "Drag a task to another day to move it.", votes: 412, voted: true, state: "started" },
  { id: "offline", title: "Work without internet", text: "Changes are saved and sent when you are back.", votes: 356, state: "planned" },
  { id: "keyboard", title: "Choose your own keyboard shortcuts", votes: 208, state: "planned" },
  { id: "guests", title: "Guests who can only comment", text: "For clients who should not change anything.", votes: 131, state: "review" },
  { id: "dark", title: "Dark mode", text: "Follows your computer, or choose it in Settings.", votes: 987, voted: true, state: "done" },
  { id: "watch", title: "An app for smart watches", text: "Too few people would use it. The phone app sends notifications to a watch already.", votes: 19, state: "declined" },
];

export default function FeatureVotingBasic() {
  return (
    <div className="w-full max-w-xl">
      <h3 className="text-xl font-semibold">What should we build next?</h3>
      <p className="mt-1 mb-4 text-muted-foreground">Vote for what you would use.</p>
      <FeatureVoting
        aria-label="Feature requests"
        tabs
        features={features}
        // Stands in for your server.
        onVote={() => new Promise((resolve) => setTimeout(resolve, 400))}
      />
    </div>
  );
}
