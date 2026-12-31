import { SplitBar } from "@/components/presets/donut-chart";

const minutes = [
  { label: "Tests", value: 412 },
  { label: "Previews", value: 286 },
  { label: "Releases", value: 74 },
  { label: "Left", value: 228 },
];

export default function DonutChartBar() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p className="flex justify-between text-sm">
        <span className="font-medium">Build minutes</span>
        <span className="text-muted-foreground">772 of 1,000 used</span>
      </p>
      <SplitBar label="Build minutes" data={minutes} />
    </div>
  );
}
