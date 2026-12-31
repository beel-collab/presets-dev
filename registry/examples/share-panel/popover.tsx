"use client";

import { Button } from "@/components/presets/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/presets/popover";
import { SharePanel } from "@/components/presets/share-panel";

export default function SharePanelPopover() {
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>Share</PopoverTrigger>
      <PopoverContent align="end" className="w-96">
        <PopoverTitle className="mb-3">Share this report</PopoverTitle>
        <SharePanel
          link="https://presets.example/reports/march-usage"
          linkRole="view"
          people={[
            { name: "Lena Hoff", email: "lena@presets.example", role: "edit", owner: true, you: true },
            { name: "Mira Solberg", email: "mira@presets.example", role: "view" },
          ]}
          onChange={async ({ type }) => {
            await new Promise((resolve) => setTimeout(resolve, 600));
            // Removing always fails here, to show that the person comes back.
            if (type === "remove") throw new Error("No connection");
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
