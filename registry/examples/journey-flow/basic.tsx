"use client";

import { useState } from "react";
import { JourneyFlow } from "@/components/presets/journey-flow";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { firstVisit, invited } from "./sample";

export default function JourneyFlowBasic() {
  const [who, setWho] = useState("first");
  return (
    <JourneyFlow
      title="The way to a live app"
      journeys={who === "first" ? firstVisit : invited}
      goal="Live app"
      depth={6}
      most={3}
      actions={
        <SegmentedControl
          aria-label="People"
          options={[
            { value: "first", label: "First visit" },
            { value: "invited", label: "Invited" },
          ]}
          value={who}
          onValueChange={setWho}
        />
      }
    />
  );
}
