"use client";

import { useState } from "react";
import { CopyButton } from "@/components/presets/copy-button";
import { SegmentedControl } from "@/components/presets/segmented-control";

const link = "https://presets.example/join/north-star-7Qm2";

export default function CopyButtonBasic() {
  const [result, setResult] = useState("works");

  return (
    <div className="grid w-full justify-items-center gap-6">
      <div className="w-full max-w-lg rounded-2xl bg-card p-5 shadow-(--shadow-box)">
        <h3 className="text-lg font-semibold">Invite people to North Star</h3>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">Everyone at Presets with this link can join until Friday.</p>
        <div className="mt-5 flex items-center gap-2 max-sm:flex-col max-sm:items-stretch sm:rounded-xl sm:border sm:border-input sm:bg-background sm:p-1.5 sm:ps-4">
          <p className="min-w-0 flex-1 truncate text-sm max-sm:rounded-xl max-sm:border max-sm:border-input max-sm:bg-background max-sm:px-3 max-sm:py-2.5">{link.replace("https://", "")}</p>
          <CopyButton
            variant="default"
            value={link}
            // Only for this switch. Leave it out, and the browser copies.
            write={result === "works" ? undefined : () => Promise.reject(new Error("blocked"))}
          >
            Copy link
          </CopyButton>
        </div>
      </div>
      <SegmentedControl
        aria-label="When you press Copy link"
        value={result}
        onValueChange={setResult}
        options={[
          { value: "works", label: "It works" },
          { value: "blocked", label: "It is blocked" },
        ]}
      />
    </div>
  );
}
