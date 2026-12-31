import { CandlestickChart } from "@/components/presets/candlestick-chart";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { friday } from "./sample";

export default function CandlestickChartDay() {
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Alder Cloud on Friday</CardTitle>
        <CardDescription>One candle for every 15 minutes</CardDescription>
      </CardHeader>
      <CandlestickChart label="Share price of Alder Cloud on Friday" data={friday} format={{ style: "currency", currency: "USD" }} className="h-72" />
    </Card>
  );
}
