"use client";

import { useState } from "react";
import { ChipGroup } from "@/components/presets/chip-group";
import { TrialBanner } from "@/components/presets/trial-banner";
import { copyHref, days, trial } from "./sample";

export default function TrialBannerCard() {
  const [today, setToday] = useState(days[0].value);

  return (
    <div className="w-full max-w-3xl text-sm">
      <TrialBanner planHref="#plans" layout="card" things="projects" trial={trial} today={today} copyHref={copyHref} />
      <ChipGroup aria-label="See it on another day" multiple={false} options={days} value={[today]} onValueChange={([day]) => day && setToday(day)} className="mt-6" />
    </div>
  );
}
