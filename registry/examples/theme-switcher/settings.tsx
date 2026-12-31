"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { type Theme, ThemeSwitcher } from "@/components/presets/theme-switcher";

const subscribe = () => () => {};

export default function ThemeSwitcherSettings() {
  const { theme, setTheme } = useTheme();
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <div className="@container w-full max-w-lg">
      <div className="flex flex-col gap-4 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 @md:flex-row @md:items-center @md:justify-between">
        <div className="text-sm">
          <h3 className="text-base font-semibold">Theme</h3>
          <p className="mt-1 text-muted-foreground">System follows your device.</p>
        </div>
        <ThemeSwitcher iconOnly={false} value={ready ? (theme as Theme) : undefined} onValueChange={setTheme} className="w-full @md:w-fit @md:shrink-0" />
      </div>
    </div>
  );
}
