import { Histogram } from "@/components/presets/histogram";
import { loads } from "./sample";

export default function HistogramLongTail() {
  return <Histogram label="Page loads by time" data={loads} names={{ value: "Time until the page can be used", count: "visits" }} step={0.25} upTo={5} format={{ style: "unit", unit: "second" }} className="max-w-2xl" />;
}
