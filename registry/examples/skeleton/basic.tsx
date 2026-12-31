"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Skeleton, SkeletonSwap, SkeletonText } from "@/components/presets/skeleton";
import { Switch } from "@/components/presets/switch";

const people = [
  { name: "Lena Hoff", role: "Runs the workshop in Oslo", last: "2 min" },
  { name: "Owen Adams", role: "Design", last: "1 h" },
  { name: "Paige Nash", role: "Billing and contracts", last: "3 h" },
  { name: "Sam Ortiz", role: "Support, mornings only", last: "2 d" },
];

export default function SkeletonBasic() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <div className="w-full rounded-xl border border-transparent bg-card pb-2 shadow-(--shadow-box)">
        <h3 className="border-b px-4 py-4 font-semibold">People</h3>
        <SkeletonSwap
          loading={loading}
          label="Loading people"
          skeleton={people.map(({ name }, index) => (
            <div key={name} className="flex items-center gap-3 px-4 py-3 text-sm">
              <Skeleton className="size-9 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1">
                <SkeletonText className="w-24" />
                <SkeletonText className={["w-44", "w-16", "w-36", "w-40"][index]} />
              </div>
              <SkeletonText className="w-9" />
            </div>
          ))}
        >
          <ul>
            {people.map(({ name, role, last }) => (
              <li key={name} className="flex items-center gap-3 px-4 py-3 text-sm">
                <Avatar name={name} className="size-9" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{name}</p>
                  <p className="truncate text-muted-foreground">{role}</p>
                </div>
                <span className="text-muted-foreground tabular-nums">{last}</span>
              </li>
            ))}
          </ul>
        </SkeletonSwap>
      </div>
      {/* Replace with your own request: loading is true until it answers. */}
      <label className="flex cursor-pointer items-center gap-3 text-sm">
        <Switch checked={loading} onCheckedChange={setLoading} />
        Loading
      </label>
    </div>
  );
}
