"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { FunnelChart } from "@/components/presets/funnel-chart";
import { SegmentedControl } from "@/components/presets/segmented-control";

const names = ["Visited the site", "Signed up", "Made a project", "Connected their code", "Went live"];
const devices = {
  Computer: [18400, 11960, 4310, 3230, 2710],
  Phone: [31200, 17780, 5150, 2470, 1530],
};
type Device = keyof typeof devices;

export default function FunnelChartBasic() {
  const [device, setDevice] = useState<Device>("Phone");
  const [run, setRun] = useState(1);

  return (
    <Card className="w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <CardHeader>
          <CardTitle>From visit to live app</CardTitle>
          <CardDescription>People on a {device.toLowerCase()}, last 30 days</CardDescription>
        </CardHeader>
        <div className="flex items-center gap-2">
          <SegmentedControl aria-label="Device" options={(Object.keys(devices) as Device[]).map((name) => ({ value: name, label: name }))} value={device} onValueChange={setDevice} />
          <Button size="sm" variant="outline" className="motion-reduce:hidden" onClick={() => setRun(run + 1)}>
            Replay
          </Button>
        </div>
      </div>
      <CardContent>
        <FunnelChart label={`From visit to live app, ${device.toLowerCase()}`} steps={names.map((name, index) => ({ label: name, value: devices[device][index] }))} run={run} />
      </CardContent>
    </Card>
  );
}
