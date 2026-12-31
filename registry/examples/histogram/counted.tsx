import { Histogram } from "@/components/presets/histogram";

// Your server can count, and send only the ranges.
const ages = [310, 1240, 2180, 1960, 1410, 820, 390, 120].map((count, index) => ({ from: 10 + index * 10, to: 20 + index * 10, count }));

export default function HistogramCounted() {
  return <Histogram label="Members by age" data={ages} names={{ value: "Age", count: "members", middle: "Median" }} className="h-56 max-w-md" />;
}
