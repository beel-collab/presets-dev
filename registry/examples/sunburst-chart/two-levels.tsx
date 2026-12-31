import { SunburstChart } from "@/components/presets/sunburst-chart";

const hours = [
  { label: "Answering", parts: [{ label: "Email", value: 212 }, { label: "Chat", value: 164 }, { label: "Phone", value: 71 }] },
  { label: "Looking things up", parts: [{ label: "In the help pages", value: 58 }, { label: "Asking engineers", value: 96 }] },
  { label: "Meetings", value: 62 },
  { label: "Writing help pages", value: 41 },
];

export default function SunburstChartTwoLevels() {
  return <SunburstChart label="Hours of the support team last week" data={hours} wholeName="Hours" format={{ style: "unit", unit: "hour" }} className="max-w-2xl" />;
}
