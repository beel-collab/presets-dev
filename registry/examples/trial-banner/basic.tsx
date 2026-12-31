"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ChipGroup } from "@/components/presets/chip-group";
import { TrialBanner } from "@/components/presets/trial-banner";
import { cn } from "@/lib/utils";
import { copyHref, days, trial } from "./sample";

// Sample content: who looks after the product today.
const shifts = [
  { name: "Lena Hoff", job: "On call", from: 8, to: 16, look: "bg-orange-soft text-orange-ink" },
  { name: "Owen Adams", job: "Release", from: 9, to: 15, look: "bg-purple-soft text-purple-ink" },
  { name: "Paige Nash", job: "Support", from: 11, to: 18, look: "bg-teal-soft text-teal-ink" },
  { name: "Sam Ortiz", job: "Support", from: 15, to: 22, look: "bg-teal-soft text-teal-ink" },
];
const [open, close] = [8, 22];
const hour = (time: number) => `${time % 12 || 12} ${time < 12 ? "AM" : "PM"}`;

/** The banner on top of a small app, and a way to look at other days. */
export default function TrialBannerBasic() {
  const [today, setToday] = useState(days[0].value);
  const isOver = today > trial.end;

  return (
    <div className="w-full max-w-4xl text-sm">
      <div className="@container overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
        <TrialBanner planHref="#plans" trial={trial} today={today} copyHref={copyHref} things="shifts" />
        <div className="p-4 @lg:p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">On duty today</h2>
            {isOver ? <p className="text-muted-foreground">You can look, but not change</p> : <Button variant="secondary">Add a shift</Button>}
          </div>
          <ul className="mt-5 flex flex-col gap-2">
            {shifts.map(({ name, job, from, to, look }) => (
              <li key={name} className="grid grid-cols-[5rem_1fr] items-center gap-2 @lg:grid-cols-[6rem_1fr] @lg:gap-3">
                <span className="truncate font-medium">{name}</span>
                <span className="rounded-md bg-muted">
                  <span
                    className={cn("flex h-10 flex-col justify-center rounded-md px-2 leading-4 @lg:px-3", look)}
                    style={{ marginLeft: `${((from - open) / (close - open)) * 100}%`, width: `${((to - from) / (close - open)) * 100}%` }}
                  >
                    <span className="truncate font-medium">{job}</span>
                    <span className="truncate text-xs @max-md:hidden">
                      {hour(from)} to {hour(to)}
                    </span>
                    <span className="truncate text-xs tabular-nums @md:hidden">
                      {from % 12 || 12} to {to % 12 || 12}
                    </span>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p id="trial-banner-day" className="mt-6 text-muted-foreground">
        See it on another day
      </p>
      <ChipGroup aria-labelledby="trial-banner-day" multiple={false} options={days} value={[today]} onValueChange={([day]) => day && setToday(day)} className="mt-3" />
    </div>
  );
}
