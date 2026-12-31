"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { TrialBanner } from "@/components/presets/trial-banner";
import type { TrialStage } from "@/components/presets/trial-banner-days";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { copyHref, trial } from "./sample";

const pages = ["Projects", "Agents", "Deployments", "Logs", "Settings"];

export default function TrialBannerNote() {
  const [closed, setClosed] = useState<TrialStage>();

  return (
    <div className="flex h-112 w-60 flex-col rounded-xl bg-muted p-3 text-sm shadow-(--shadow-box)">
      <div className="p-2">
        <PresetsLogo className="size-7" />
      </div>
      <nav aria-label="Pages" className="mt-2 flex flex-col">
        {pages.map((page, index) => (
          <a key={page} href="#trial-note" aria-current={index === 0 ? "page" : undefined} className="rounded-md px-2 py-1.5 text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 aria-[current]:bg-accent aria-[current]:font-medium aria-[current]:text-foreground motion-reduce:transition-none">
            {page}
          </a>
        ))}
      </nav>
      <div className="mt-auto">
        {closed && (
          <Button variant="outline" size="sm" className="w-full" onClick={() => setClosed(undefined)}>
            Show the note again
          </Button>
        )}
        <TrialBanner planHref="#plans" layout="note" things="projects" trial={trial} today="2026-12-23" copyHref={copyHref} closedIn={closed} onClose={setClosed} />
      </div>
    </div>
  );
}
