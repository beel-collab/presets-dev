import { BrushChart } from "@/components/presets/brush-chart";

// Sample numbers for one week, one for each hour. The sensor was off for nine hours.
const degrees = Array.from({ length: 168 }, (_, hour) => ({
  time: new Date(Date.UTC(2026, 11, 14, hour)).toISOString().slice(0, 16),
  value: hour > 98 && hour < 108 ? null : 1.5 - Math.cos(((hour - 3) / 24) * 2 * Math.PI) * 4.2 - Math.sin(hour / 30) * 3 + Math.sin(hour * 1.9) * 0.3,
}));

export default function BrushChartHours() {
  return <BrushChart label="Temperature on the roof" data={degrees} show={72} format={{ style: "unit", unit: "celsius", maximumFractionDigits: 1 }} className="h-72 max-w-2xl" />;
}
