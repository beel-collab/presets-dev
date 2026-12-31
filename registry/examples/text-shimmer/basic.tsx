"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { TextShimmer } from "@/components/presets/text-shimmer";

export default function TextShimmerBasic() {
  const [working, setWorking] = useState(true);

  // Stands in for your server.
  useEffect(() => {
    if (!working) return;
    const timer = setTimeout(() => setWorking(false), 9000);
    return () => clearTimeout(timer);
  }, [working]);

  return (
    <div className="grid w-full max-w-lg gap-5">
      <p className="ms-auto w-fit rounded-[calc(var(--radius)*1.375)] bg-secondary px-4 py-2.5">What changed in the contract since May?</p>
      <div className="min-h-32">
        <p role="status" className="text-lg font-medium">
          <TextShimmer active={working}>{working ? "Comparing 2 versions of the contract" : "Compared 2 versions of the contract"}</TextShimmer>
        </p>
        {!working && (
          <div className="mt-2 grid justify-items-start gap-4 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
            <p className="leading-6">Two things: the notice period went from 30 to 60 days, and the yearly price rise is now capped at 4%.</p>
            <Button variant="secondary" size="sm" onClick={() => setWorking(true)}>
              Ask again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
