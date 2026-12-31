import { BarChart } from "@/components/presets/bar-chart";

// October has no number yet.
const change = [
  { label: "Jan", value: 18400 },
  { label: "Feb", value: 6200 },
  { label: "Mar", value: -9100 },
  { label: "Apr", value: -3400 },
  { label: "May", value: 12800 },
  { label: "Jun", value: 21500 },
  { label: "Jul", value: 9700 },
  { label: "Aug", value: -14200 },
  { label: "Sep", value: 4900 },
  { label: "Oct", value: null },
];

export default function BarChartNegative() {
  return <BarChart label="Profit or loss by month" data={change} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} className="max-w-2xl" />;
}
