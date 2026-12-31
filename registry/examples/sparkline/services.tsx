import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { Sparkline } from "@/components/presets/sparkline";

const services: { name: string; now: number; normal: [number, number]; values: number[] }[] = [
  { name: "Website", now: 182, normal: [160, 215], values: [176, 181, 174, 190, 185, 179, 188, 184, 180, 187, 183, 182] },
  { name: "Search", now: 418, normal: [180, 260], values: [205, 212, 208, 219, 214, 221, 226, 218, 247, 312, 376, 418] },
  { name: "Payments", now: 231, normal: [200, 285], values: [228, 236, 241, 232, 229, 238, 262, 318, 291, 246, 234, 231] },
  { name: "Email", now: 96, normal: [80, 115], values: [104, 98, 101, 107, 99, 95, 102, 97, 100, 94, 98, 96] },
];

export default function SparklineServices() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Response time</CardTitle>
        <CardDescription>Last 12 hours, with the normal range</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {services.map(({ name, now, normal, values }) => (
            <li key={name} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <Sparkline label={`${name}, response time`} values={values} last normal={normal} format={{ style: "unit", unit: "millisecond" }} className="sm:w-28" />
              <span className="w-14 text-right font-medium tabular-nums">{now} ms</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
