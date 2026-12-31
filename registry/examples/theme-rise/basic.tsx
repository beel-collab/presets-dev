"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { ThemeRise } from "@/components/presets/theme-rise";

const subscribe = () => () => {};

export default function ThemeRiseBasic() {
  // This example uses next-themes. Any other way to read and save the theme works too.
  const { resolvedTheme, setTheme } = useTheme();
  // The server does not know the theme, so the button waits until the page runs in the browser.
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <div className="flex w-full max-w-md flex-wrap items-center justify-between gap-4 rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <div>
        <h3 className="font-semibold">Theme</h3>
        <p className="text-sm text-muted-foreground">This changes the whole page.</p>
      </div>
      <ThemeRise iconOnly={false} value={ready ? (resolvedTheme as "light" | "dark") : undefined} onValueChange={setTheme} />
    </div>
  );
}
