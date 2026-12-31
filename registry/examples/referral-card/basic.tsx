"use client";

import { useState } from "react";
import { ReferralCard } from "@/components/presets/referral-card";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { friends, rewards } from "./sample";

const answers = [
  { value: "works", label: "Reminders work" },
  { value: "fails", label: "Reminders fail" },
] as const;

export default function ReferralCardBasic() {
  const [answer, setAnswer] = useState<"works" | "fails">("works");

  async function remind() {
    // Stands in for your server.
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (answer === "fails") throw new Error("No connection");
  }

  return (
    <div className="grid w-full max-w-4xl justify-items-center gap-5">
      <SegmentedControl aria-label="What happens" options={answers} value={answer} onValueChange={setAnswer} />
      <ReferralCard
        title="Give €20, get €20"
        description="Your friend gets €20 off the first month. When they pay for it, you get €20 too."
        link="https://presets.example/r/lena-hoff"
        friends={friends}
        rewards={rewards}
        earned="€80"
        onRemind={remind}
      />
    </div>
  );
}
