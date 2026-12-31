import { DonutChart } from "@/components/presets/donut-chart";

const answers = [
  { label: "Very happy", value: 184 },
  { label: "Happy", value: 121 },
  { label: "Not sure", value: 38 },
  { label: "Unhappy", value: 17 },
];

export default function DonutChartSmall() {
  return <DonutChart label="How happy customers are" data={answers} names={{ other: "Other", total: "Answers" }} className="max-w-md" />;
}
