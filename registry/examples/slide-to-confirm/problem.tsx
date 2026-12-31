"use client";

import { useRef } from "react";
import { SlideToConfirm } from "@/components/presets/slide-to-confirm";

export default function SlideToConfirmProblem() {
  const tries = useRef(0);

  async function switchOver() {
    // Stands in for your server.
    await new Promise((done) => setTimeout(done, 1000));
    tries.current += 1;
    if (tries.current === 1) throw new Error("The copy did not answer. Nothing has changed.");
  }

  return (
    <div className="w-full max-w-sm rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <h3 className="font-semibold">Main database</h3>
      <p className="mt-1 text-sm text-muted-foreground">No answer since 6:40 PM</p>
      <SlideToConfirm className="mt-5" action="Switch over" description="Your apps then use the copy, until somebody switches back." working="Switching" done="Switched" onConfirm={switchOver} />
    </div>
  );
}
