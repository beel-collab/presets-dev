"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { ShapeLoader, type ShapeLoaderProps } from "@/components/presets/shape-loader";

const states = {
  loading: { shape: "working", title: "Building your app", about: "This takes about a minute." },
  done: { shape: "done", title: "Your app is live", about: "checkout.presets.example", action: "Build again" },
  empty: { shape: "done", title: "Nothing to build", about: "There are no new commits since your last build.", action: "Build anyway" },
  error: { shape: "error", title: "The build failed", about: "Two tests did not pass. Your old version is still live.", action: "Try again" },
} satisfies Record<string, { shape: ShapeLoaderProps["status"]; title: string; about: string; action?: string }>;

export default function ShapeLoaderBasic() {
  const [state, setState] = useState<keyof typeof states>("loading");
  const [isBuilding, setIsBuilding] = useState(false);
  const title = useRef<HTMLParagraphElement>(null);
  const { shape, about, ...words } = states[state];

  // Stands in for your server.
  useEffect(() => {
    if (!isBuilding) return;
    const timer = setTimeout(() => {
      setState("done");
      setIsBuilding(false);
    }, 2600);
    return () => clearTimeout(timer);
  }, [isBuilding]);

  function build() {
    setState("loading");
    setIsBuilding(true);
    // The button goes away, so the focus goes to the words above it.
    title.current?.focus();
  }

  return (
    <div className="grid w-full justify-items-center gap-6">
      <div className="flex min-h-78 w-full max-w-sm flex-col items-center rounded-2xl bg-card px-5 py-10 text-center shadow-(--shadow-box)">
        <ShapeLoader status={shape} labels={{ working: "Building", done: words.title }} className="size-20" />
        <p ref={title} tabIndex={-1} className="mt-7 text-lg font-semibold outline-none">
          {words.title}
        </p>
        <p className="mt-1 text-sm text-balance text-muted-foreground">{about}</p>
        {"action" in words && (
          <Button variant="outline" size="sm" className="mt-5 transition-opacity duration-200 motion-safe:starting:opacity-0" onClick={build}>
            {words.action}
          </Button>
        )}
      </div>
      <SegmentedControl
        aria-label="Show it while"
        value={state}
        onValueChange={(next) => {
          setIsBuilding(false);
          setState(next);
        }}
        options={[
          { value: "loading", label: "Loading" },
          { value: "done", label: "Done" },
          { value: "empty", label: "Empty" },
          { value: "error", label: "Error" },
        ]}
      />
    </div>
  );
}
