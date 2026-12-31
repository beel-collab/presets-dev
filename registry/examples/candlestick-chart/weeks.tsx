import { type Candle, CandlestickChart } from "@/components/presets/candlestick-chart";

// Euros for one hour on a large server, bought at the price of the moment, by week.
const hour: Candle[] = [
  { time: "2026-09-28", open: 5.12, high: 5.31, low: 5.04, close: 5.26 },
  { time: "2026-10-05", open: 5.26, high: 5.44, low: 5.2, close: 5.39 },
  { time: "2026-10-12", open: 5.39, high: 5.42, low: 5.11, close: 5.18 },
  { time: "2026-10-19", open: 5.18, high: 5.33, low: 5.07, close: 5.29 },
  { time: "2026-10-26", open: 5.29, high: 5.68, low: 5.27, close: 5.61 },
  { time: "2026-11-02", open: 5.61, high: 5.94, low: 5.55, close: 5.88 },
  { time: "2026-11-09", open: 5.88, high: 5.97, low: 5.62, close: 5.7 },
  { time: "2026-11-16", open: 5.7, high: 5.79, low: 5.41, close: 5.47 },
  { time: "2026-11-23", open: 5.47, high: 5.6, low: 5.38, close: 5.55 },
  { time: "2026-11-30", open: 5.55, high: 5.83, low: 5.51, close: 5.76 },
  { time: "2026-12-07", open: 5.76, high: 5.81, low: 5.58, close: 5.63 },
  { time: "2026-12-14", open: 5.63, high: 5.92, low: 5.6, close: 5.87 },
];

export default function CandlestickChartWeeks() {
  return <CandlestickChart label="Price of one server hour by week" data={hour} format={{ style: "currency", currency: "EUR" }} locale="de-DE" names={{ open: "Anfang", high: "Hoch", low: "Tief", close: "Ende", time: "Woche ab" }} className="h-60 max-w-xl" />;
}
