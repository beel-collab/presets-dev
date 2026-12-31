"use client";

import { ThemeButton, type ThemeButtonProps } from "@/components/presets/theme-button";

export type ThemeSplitProps = ThemeButtonProps;

const split = { clipPath: ["inset(0 50%)", "inset(0 0%)"] as [string, string], duration: 550 };

/** A light and dark button. The page opens from the middle into the new theme. */
export function ThemeSplit(props: ThemeSplitProps) {
  return <ThemeButton data-slot="theme-split" sweep={split} {...props} />;
}
