import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { HorizonChart } from "@/components/presets/horizon-chart";
import { services, times } from "./sample";

export default function HorizonChartBasic() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Search has used too much memory for nine days</CardTitle>
        <CardDescription>Memory of each service compared with its normal use at that time of day</CardDescription>
      </CardHeader>
      <HorizonChart label="Memory of each service compared with normal" times={times} data={services} format={{ style: "unit", unit: "gigabyte" }} names={{ value: "Used" }} />
    </Card>
  );
}
