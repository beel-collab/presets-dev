"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { ThemeSplit } from "@/components/presets/theme-split";

const never = () => () => {};

export function ThemeChoice() {
  const { resolvedTheme, setTheme } = useTheme();
  // The server does not know the theme, so the button waits for the browser.
  const ready = useSyncExternalStore(never, () => true, () => false);
  return <ThemeSplit value={ready ? (resolvedTheme as "light" | "dark") : undefined} onValueChange={setTheme} variant="ghost" size="icon" />;
}
