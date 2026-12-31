import { AreaChart } from "@/components/presets/area-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

/** Always the same uneven numbers for the same seed, so the server and the browser agree. Good days and bad days come in small groups. */
function drift(seed: number, size: number) {
  let [state, now] = [seed, 0];
  return Array.from({ length: 180 }, () => {
    state = (state * 48271) % 2147483647;
    now = now * 0.72 + (state / 2147483647 - 0.5) * size;
    return now;
  });
}
const [search, direct, newsletter] = [drift(4711, 190), drift(1213, 120), drift(907, 70)];

// Sample numbers for 180 days. Replace them with your own.
const visits = Array.from({ length: 180 }, (_, day) => {
  // The launch brings many people on one day, and fewer on each day after it.
  const launch = day < 101 ? 0 : 460 * Math.exp(-(day - 101) / 7);
  return {
    label: `${months[Math.floor(day / 30)]} ${(day % 30) + 1}`,
    values: [
      Math.round(820 + day * 4.2 + search[day]),
      Math.round(460 + day * 1.6 + direct[day]),
      Math.round(210 + day * 1.1 + newsletter[day] + launch),
    ],
  };
});

export default function AreaChartTraffic() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Visits per day</CardTitle>
        <CardDescription>By source, January to June</CardDescription>
      </CardHeader>
      <CardContent>
        <AreaChart label="Visits by source" data={visits} series={["Search", "Direct", "Newsletter"]} stacked zoom className="h-72" />
      </CardContent>
    </Card>
  );
}
