import { type RevenueAccount, RevenueChanges } from "@/components/presets/revenue-changes";

// Sample content: teams that pay each month for seats and agent runs.
const months = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
const accounts: RevenueAccount[] = [
  { name: "Fjord Bank", amounts: [4800, 4800, 4800, 5200, 5200, 5200] },
  { name: "Shaw Health", amounts: [4100, 4100, 4300, 4300, 4300, 5400], notes: { "2026-12": "The data team joined too" } },
  { name: "Lumen Labs", amounts: [3600, 3600, 3600, 3600, 3600, 3600] },
  { name: "Harbor Finance", amounts: [3200, 3200, 3200, 3200, 3400, 3400] },
  { name: "Adams Software", amounts: [2900, 2900, 2900, 3100, 3100, 3850], notes: { "2026-12": "Added a second workspace" } },
  { name: "Osborn Logistics", amounts: [3400, 3400, 3400, 3400, 3400, 2300], notes: { "2026-12": "Moved two old apps away" } },
  { name: "Lindqvist Labs", amounts: [1800, 1800, 1950, 1950, 1950, 1950] },
  { name: "Duarte Learning", amounts: [2600, 0, 2600, 2600, 2600, 2600], notes: { "2026-08": "Paused for the summer", "2026-09": "Back after the summer" } },
  { name: "Nordlys Studio", amounts: [1500, 1500, 1500, 1200, 1200, 1650], notes: { "2026-10": "Fewer agent runs" } },
  { name: "Tidewater Cloud", amounts: [2200, 2200, 2200, 2200, 2200, 0], notes: { "2026-12": "Bought by another company" } },
  { name: "Fern Analytics", amounts: [950, 950, 950, 950, 950, 700] },
  { name: "Blue Door Apps", amounts: [1100, 1100, 1100, 0, 0, 0], notes: { "2026-10": "Closed their app" } },
  { name: "Kestrel Robotics", amounts: [0, 850, 850, 850, 1100, 1100] },
  { name: "Polar Maps", amounts: [0, 0, 700, 700, 700, 0], notes: { "2026-12": "Their test of three months ended" } },
  { name: "Holt Legal Tech", amounts: [0, 0, 0, 1900, 1900, 1900] },
  { name: "Observa Metrics", amounts: [0, 0, 0, 0, 1450, 1450] },
  { name: "Halden Energy", amounts: [0, 0, 0, 0, 0, 3150], notes: { "2026-12": "105 seats on the Team plan" } },
  { name: "Greenline Data", amounts: [0, 0, 0, 0, 0, 980] },
  { name: "Quill Notes", amounts: [0, 0, 0, 0, 0, 420] },
];

export default function RevenueChangesBasic() {
  return <RevenueChanges months={months} accounts={accounts} />;
}
