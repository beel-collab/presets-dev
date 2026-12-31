"use client";

import { BulkActions } from "@/components/presets/bulk-actions";
import { createSampleServer } from "./sample";

const server = createSampleServer();

export default function BulkActionsBasic() {
  // Three rows are chosen from the start, so the bar is there at once. Leave defaultSelected out in most lists.
  return <BulkActions server={server} defaultSelected={["5811", "5809", "5806"]} />;
}
