import { WaffleChart } from "@/components/presets/waffle-chart";

export default function WaffleChartGoal() {
  return <WaffleChart label="Seats at the developer conference" data={[{ label: "Sold", value: 1_864 }, { label: "Kept for speakers", value: 420 }]} total={3_000} names={{ rest: "Still free", total: "All seats" }} className="max-w-lg" />;
}
