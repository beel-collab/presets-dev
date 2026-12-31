"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { ThemeSplit } from "@/components/presets/theme-split";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const subscribe = () => () => {};

export default function ThemeSplitHeader() {
  const { resolvedTheme, setTheme } = useTheme();
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <div className="flex w-full max-w-2xl items-center gap-5 border-b pb-3 text-sm">
      <PresetsLogo className="mr-auto size-8" />
      <a href="#work" className="rounded-sm py-1 outline-ring focus-visible:outline-2">
        Work
      </a>
      <a href="#prices" className="rounded-sm py-1 outline-ring focus-visible:outline-2">
        Prices
      </a>
      <ThemeSplit value={ready ? (resolvedTheme as "light" | "dark") : undefined} onValueChange={setTheme} />
    </div>
  );
}
