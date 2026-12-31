import { Retention } from "@/components/presets/retention";
import type { StartMonth } from "@/components/presets/retention-sums";

// Sample content: teams that start to pay for a platform, and how many still pay in the months after.
const groups: StartMonth[] = [
  { month: "2026-01", people: [182, 156, 139, 130, 124, 117, 112, 111, 106, 103, 104, 102] },
  { month: "2026-02", people: [164, 137, 127, 117, 108, 105, 101, 96, 95, 94, 90] },
  { month: "2026-03", people: [205, 177, 158, 147, 142, 134, 128, 126, 122, 119] },
  { month: "2026-04", people: [412, 298, 240, 199, 166, 145, 128, 110, 100], note: "The first month was free." },
  { month: "2026-05", people: [221, 189, 169, 156, 149, 141, 134, 132] },
  { month: "2026-06", people: [176, 148, 136, 127, 117, 113, 111] },
  { month: "2026-07", people: [168, 145, 131, 121, 117, 112] },
  { month: "2026-08", people: [193, 169, 158, 151, 143], note: "The first month teams could pause their plan." },
  { month: "2026-09", people: [248, 223, 208, 196] },
  { month: "2026-10", people: [231, 205, 193] },
  { month: "2026-11", people: [214, 191] },
  { month: "2026-12", people: [198] },
];

export default function RetentionBasic() {
  return <Retention groups={groups} />;
}
