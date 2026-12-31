import type { ReferralFriend, ReferralReward } from "@/components/presets/referral-card";

export const rewards: ReferralReward[] = [
  { friends: 1, title: "1 month free" },
  { friends: 6, title: "6 months free" },
  { friends: 20, title: "a free year" },
];

/** The newest first. */
export const friends: ReferralFriend[] = [
  { id: "1", name: "Paige Nash", status: "done", date: "2026-10-21" },
  { id: "2", name: "tomas.berg@brook.example", status: "invited", date: "2026-10-19" },
  { id: "3", name: "Owen Adams", status: "joined", date: "2026-10-14" },
  { id: "4", name: "Sam Ortiz", status: "done", date: "2026-10-09" },
  { id: "5", name: "Holly Shaw", status: "done", date: "2026-09-30" },
  { id: "6", name: "noah@brook.example", status: "invited", date: "2026-09-28" },
  { id: "7", name: "Ines Duarte", status: "done", date: "2026-09-12" },
];
