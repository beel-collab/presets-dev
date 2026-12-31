import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { IconMorph, type IconMorphProps } from "@/components/presets/icon-morph";

const icons: IconMorphProps["icon"][] = ["menu", "play", "plus", "chevron", "copy", "volume", "sun", "bell", "eye", "lock"];

test.each(icons)("both shapes of %s have the same commands, so every number has a partner", (icon) => {
  const path = (active: boolean) => {
    const { container, unmount } = render(<IconMorph icon={icon} active={active} />);
    const d = container.querySelector("path")!.getAttribute("d")!;
    unmount();
    return d;
  };
  const commands = (d: string) => d.replace(/[\d.]+/g, "0");
  expect(commands(path(true))).toBe(commands(path(false)));
  expect(path(true)).not.toBe(path(false));
  expect(path(true) + path(false)).not.toContain("-");
});
