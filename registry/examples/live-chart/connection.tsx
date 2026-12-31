"use client";

import { useState } from "react";
import { LiveChart } from "@/components/presets/live-chart";
import { Switch } from "@/components/presets/switch";
import { useServer } from "./server";

export default function LiveChartConnection() {
  const [connected, setConnected] = useState(true);
  const points = useServer(connected);

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <h3 className="font-semibold">Messages a second</h3>
      <LiveChart label="Messages a second" points={points} connected={connected} seconds={30} />
      <label className="flex items-center gap-3 self-start text-sm">
        <Switch checked={connected} onCheckedChange={setConnected} />
        Connected to the server
      </label>
    </div>
  );
}
