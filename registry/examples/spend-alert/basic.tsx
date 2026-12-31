"use client";

import { SpendAlert } from "@/components/presets/spend-alert";
import type { SpendRules } from "@/components/presets/spend-alert-sums";

// Sample content: a podcast studio that has its recordings written out, 23 days into December. Amounts are in cents.
const daily = [1240, 1480, 1610, 1390, 420, 310, 1720, 1550, 1880, 1640, 1490, 380, 290, 3120, 3860, 3410, 2950, 2780, 610, 540, 2640, 2870, 2730];
const rules: SpendRules = { limit: 50000, warnAt: [50, 75], tell: ["lena"], stop: false };
const people = [
  { id: "lena", name: "Lena Hoff" },
  { id: "owen", name: "Owen Adams" },
  { id: "paige", name: "Paige Nash" },
];

// Stands in for your server. It takes a moment and always works.
const save = () => new Promise((resolve) => setTimeout(resolve, 800));

export default function SpendAlertBasic() {
  return <SpendAlert month="2026-12" daily={daily} rules={rules} people={people} stopNote="New recordings wait until next month. Nothing is lost." onSave={save} />;
}
