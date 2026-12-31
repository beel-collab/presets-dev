"use client";

import { ReleaseChecklist } from "@/components/presets/release-checklist";
import { useSampleRelease } from "./sample";

export default function ReleaseChecklistBasic() {
  return <ReleaseChecklist {...useSampleRelease()} />;
}
