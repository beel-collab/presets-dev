import { ReferralCard } from "@/components/presets/referral-card";
import { rewards } from "./sample";

export default function ReferralCardStart() {
  return (
    <ReferralCard
      title="Give a month, get a month"
      description="Another team gets its first month free. When it stays, your next month is free too."
      link="https://presets.example/r/lena-hoff"
      friends={[]}
      rewards={rewards}
      className="max-w-md"
    />
  );
}
