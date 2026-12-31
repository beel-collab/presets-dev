import { WaffleChart } from "@/components/presets/waffle-chart";

const trials = [
  { label: "Pay after the trial", value: 2314 },
  { label: "Stay on the free plan", value: 3130 },
  { label: "Leave", value: 4580 },
];

export default function WaffleChartPeople() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <h3 className="font-semibold">Of 100 people who try it, 23 stay and pay</h3>
      <WaffleChart label="What people do after the trial" data={trials} shape="person" columns={20} amounts={false} />
    </div>
  );
}
