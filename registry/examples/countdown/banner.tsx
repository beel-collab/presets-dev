"use client";

import { useSyncExternalStore } from "react";
import { Countdown } from "@/components/presets/countdown";

const hour = 3_600_000;
const ends = Date.now() + 5.4 * hour;
const never = () => () => {};

export default function CountdownBanner() {
  // Your own end is a fixed moment from your server, the same for everybody.
  const to = useSyncExternalStore(
    never,
    () => ends,
    () => undefined,
  );

  return (
    <p className="w-full max-w-lg rounded-xl bg-yellow-soft px-4 py-3 text-center text-sm text-balance text-yellow-ink">
      Time left to deploy before the break:{" "}
      <Countdown to={to} label="Deployments stop in" variant="inline">
        <span className="font-medium">over. We deploy again on January 4.</span>
      </Countdown>
    </p>
  );
}
