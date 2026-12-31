"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { ToolServers } from "@/components/presets/tool-servers";
import { type Database, makeCalls, sampleServers } from "./sample";

export default function ToolServersBasic() {
  const [database, setDatabase] = useState<Database>("off");

  return (
    <div className="flex w-full max-w-5xl flex-col gap-4">
      {/* Only for this example: it decides what happens after "Try again". */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span id="tool-servers-database" className="text-muted-foreground">
          The test database
        </span>
        <SegmentedControl
          aria-labelledby="tool-servers-database"
          options={[
            { value: "off", label: "Switched off" },
            { value: "on", label: "Runs again" },
          ]}
          value={database}
          onValueChange={setDatabase}
          className="w-60"
        />
      </div>
      <ToolServers servers={sampleServers} calls={makeCalls(database)} defaultServer="database" />
    </div>
  );
}
