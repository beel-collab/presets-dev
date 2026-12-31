"use client";

import { SegmentedControl, type SegmentedControlProps } from "@/components/presets/segmented-control";

export type Theme = "light" | "dark" | "system";

export interface ThemeSwitcherProps extends Omit<SegmentedControlProps<Theme>, "options"> {
  /** Set it to false to show words instead of icons. */
  iconOnly?: boolean;
  /** The words, for another language. Screen readers hear them when only the icons show. */
  labels?: Record<Theme, string>;
}

const icons = {
  light: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  dark: "M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z",
  system: "M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8 20h8M12 16v4",
};
const themes: Theme[] = ["light", "dark", "system"];

/** Light, dark, or the same as the device. It only says what people chose, so connect it with value and onValueChange. */
export function ThemeSwitcher({
  labels = { light: "Light", dark: "Dark", system: "System" },
  iconOnly = true,
  onValueChange,
  ...props
}: ThemeSwitcherProps) {
  return (
    <SegmentedControl<Theme>
      aria-label="Theme"
      iconOnly={iconOnly}
      options={themes.map((theme) => ({
        value: theme,
        label: labels[theme],
        // Words and icons together do not fit on a small phone, and say the same thing.
        icon: iconOnly && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={icons[theme]} />
          </svg>
        ),
      }))}
      onValueChange={(theme) => {
        pauseTransitions();
        onValueChange?.(theme);
      }}
      {...props}
    />
  );
}

/** The whole page changes color in one frame. Without this, buttons and links would fade behind the rest. */
function pauseTransitions() {
  const style = document.createElement("style");
  style.textContent =
    '*:not([data-slot="segmented-control-thumb"]), ::before, ::after { transition: none !important; }';
  document.head.append(style);
  requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
}
