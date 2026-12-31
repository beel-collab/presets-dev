import { UsageBilling } from "@/components/presets/usage-billing";
import type { UsedPart } from "@/components/presets/usage-billing-sums";

// Sample content: a platform for AI agents, 23 days into December. Prices are in cents.
const parts: UsedPart[] = [
  {
    name: "Agent runs",
    unit: "runs",
    price: 1200,
    pack: 1000,
    included: 2000,
    daily: [810, 940, 905, 870, 310, 180, 860, 920, 980, 890, 905, 340, 210, 6420, 5150, 1240, 1020, 960, 380, 240, 990, 1050, 1110],
  },
  { name: "Sandbox time", unit: "minutes", price: 180, pack: 100, included: 1000, daily: [310, 295, 340, 325, 90, 40, 365, 330, 310, 290, 345, 110, 35, 610, 540, 420, 380, 350, 120, 60, 410, 395, 370] },
  { name: "Web searches", unit: "searches", price: 5, pack: 1, included: 100, daily: [22, 18, 25, 19, 31, 28, 24, 20, 17, 22, 26, 30, 33, 48, 41, 29, 24, 22, 35, 31, 27, 25, 23] },
  { name: "Text message alerts", unit: "alerts", price: 7, pack: 1, included: 50, daily: [6, 9, 4, 7, 0, 0, 8, 5, 6, 11, 4, 0, 0, 9, 7, 5, 8, 6, 0, 0, 7, 4, 5] },
];

export default function UsageBillingBasic() {
  return <UsageBilling month="2026-12" base={4900} baseName="Team plan" parts={parts} limit={60000} />;
}
