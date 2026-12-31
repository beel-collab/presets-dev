"use client";

import { ThemeButton, type ThemeButtonProps } from "@/components/presets/theme-button";

export type ThemeRiseProps = ThemeButtonProps;

// A wide arc, so the edge looks like a horizon. It is wider than the page, and at the end it covers the top corners too.
const rise = { clipPath: ["ellipse(120% 0% at 50% 100%)", "ellipse(120% 112% at 50% 100%)"] as [string, string], duration: 650 };

/** A light and dark button. The new theme rises over the page from the bottom. */
export function ThemeRise(props: ThemeRiseProps) {
  return <ThemeButton data-slot="theme-rise" sweep={rise} {...props} />;
}
