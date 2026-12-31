"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { ShareSheet } from "@/components/presets/share-sheet";

const url = "https://docs.presets.example/reports/march-9";
const answers = [
  { value: "works", label: "It works" },
  { value: "fails", label: "It fails" },
] as const;

export default function ShareSheetWays() {
  const [answer, setAnswer] = useState<"works" | "fails">("works");

  /** Stands in for your server. */
  async function post() {
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (answer === "fails") throw new Error("No connection");
  }

  return (
    <div className="grid justify-items-center gap-5">
      <SegmentedControl aria-label="What happens" options={answers} value={answer} onValueChange={setAnswer} />
      <ShareSheet
        trigger={<Button>Share the report</Button>}
        title="What happened on March 9"
        url={url}
        ways={[
          {
            label: "Team chat",
            onSelect: post,
            done: "Posted in the team channel.",
            failed: "The team chat did not answer. Press it once more, or copy the link.",
            icon: <Icon path="M9 4 7 20M17 4l-2 16M4.5 9h16M3.5 15h16" />,
          },
          { label: "Print", onSelect: () => window.print(), icon: <Icon path="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z" /> },
        ]}
        write={(text) => {
          if (answer === "fails") throw new Error("Not allowed");
          return navigator.clipboard.writeText(text);
        }}
      />
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
