import { type ComparisonGroup, ComparisonTable } from "@/components/presets/comparison-table";

const groups: ComparisonGroup[] = [
  {
    title: "Going live",
    rows: [
      { label: "Price for 20 people", values: ["$240 a month", "$380 a month", "$520 a month", "$90 a month"] },
      { label: "Deployments", values: ["No limit", "300 a month", "No limit", "By hand"] },
      { label: "A preview for every change", values: [true, false, "$60 extra", "With a script"] },
      { label: "Your own address", values: [true, true, true, true] },
      { label: "Back to the last version in a minute", values: [true, false, false, true] },
    ],
  },
  {
    title: "Agents",
    rows: [
      { label: "Agents that review code", values: [true, true, true, false] },
      { label: "A daily limit for each agent", values: [true, false, false, false] },
      { label: "Countries with servers", values: ["3", "1", "41", "Any"] },
    ],
  },
  {
    title: "Help",
    rows: [
      { label: "A person on the phone", values: ["Every day", "Weekdays", "Weekdays", false] },
      { label: "Alerts on the phone", values: [true, true, true, false] },
      { label: "Moving your old projects", values: ["We do it", "You do it", "We do it, $500", "You do it"] },
    ],
  },
];

export default function ComparisonTableBasic() {
  return (
    <ComparisonTable
      title="Hosting for software teams, side by side"
      text="We are not the best at everything. If you need servers in ten countries, Grossfeld fits you better."
      names={["Presets", "Deployhand", "Grossfeld", "Your own server"]}
      groups={groups}
      source="From public price pages, checked on December 3, 2026."
      action={{ label: "Try Presets free for a month", href: "#start" }}
    />
  );
}
