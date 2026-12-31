"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { type Theme, ThemeSwitcher } from "@/components/presets/theme-switcher";

const subscribe = () => () => {};

export default function ThemeSwitcherBasic() {
  // This example uses next-themes. Any other way to read and save the theme works too.
  const { theme, setTheme } = useTheme();
  // The server does not know the theme, so nothing is chosen until the page runs in the browser.
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  return (
    <footer className="flex w-full max-w-md items-center justify-between gap-4 border-t pt-4 text-sm text-muted-foreground">
      <p>Presets, Rotterdam</p>
      <ThemeSwitcher value={ready ? (theme as Theme) : undefined} onValueChange={setTheme} />
    </footer>
  );
}
