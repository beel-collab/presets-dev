"use client";

import { CodeDiff } from "@/components/presets/code-diff";
import { toast } from "@/components/presets/toast";
import { after, before } from "./files";

export default function CodeDiffBasic() {
  return (
    <CodeDiff
      className="max-w-3xl"
      file="src/orders/total.ts"
      before={before}
      after={after}
      defaultView="unified"
      onReview={({ text, left }) => {
        // Stands in for your server.
        if (left === 0) toast("Review finished", { description: `The file now has ${text.split("\n").length} lines.` });
      }}
    />
  );
}
