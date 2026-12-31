import { Card, CardTitle } from "@/components/presets/card";
import { ChartRangePicker } from "@/components/presets/chart-range-picker";
import { runs } from "./sample";

export default function ChartRangePickerBasic() {
  return (
    <Card className="w-full gap-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">Agent runs</CardTitle>
      <ChartRangePicker label="Agent runs by day" data={runs} choices={[7, 30, 60]} format={{ maximumFractionDigits: 0 }} />
    </Card>
  );
}
