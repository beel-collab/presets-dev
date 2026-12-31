import { SlopeChart } from "@/components/presets/slope-chart";

const countries = [
  ["Norway", 12.4, 12.8],
  ["Germany", 12.3, 14.9],
  ["Sweden", 12.1, 12.6],
  ["France", 11.9, 11.2],
  ["Denmark", 11.8, 12.7],
  ["Spain", 11.8, 10.4],
  ["Finland", 11.6, 11.3],
  ["Belgium", 11.5, 11.4],
  ["Canada", 11.4, 12.5],
  ["Portugal", 9.7, 9.9],
  ["Poland", 9.6, 10.3],
  ["Brazil", 7.2, 9.8],
] as const;

export default function SlopeChartMany() {
  return (
    <SlopeChart
      label="Monthly income from each seat"
      data={countries.map(([label, before, after]) => ({ label, before, after }))}
      names={{ before: "Last year", after: "This year" }}
      focus="Brazil"
      format={{ style: "currency", currency: "USD" }}
      className="h-96 max-w-xl"
    />
  );
}
