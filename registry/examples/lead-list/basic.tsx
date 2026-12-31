"use client";

import { LeadList } from "@/components/presets/lead-list";
import { leads } from "./sample";

// Stands in for your server.
const save = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export default function LeadListBasic() {
  return <LeadList leads={leads} today="2026-12-23" onStep={save} />;
}
