import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Gauge } from "@/components/presets/gauge";

const zones = [{ name: "Slow", upTo: 49 }, { name: "Fast" }];

test.each(["arc", "bar"] as const)("the %s shows its number, zone and target", (variant) => {
  const { container } = render(<Gauge label="Speed" value={71} variant={variant} zones={zones} target={85} targetLabel="Goal" />);
  expect(screen.getByRole("meter", { name: "Speed" }).getAttribute("aria-valuetext")).toBe("71, Fast, Goal 85");
  expect(container.textContent).toMatch(/Goal ?85/);
  expect(screen.getByText("Fast")).toBeTruthy();
});

test("the arc draws nothing for the lowest value and for no number", () => {
  const count = (value: number | null) => {
    const { container, unmount } = render(<Gauge label="Speed" value={value} />);
    const { length } = container.querySelectorAll("path");
    unmount();
    return length;
  };
  expect(count(0)).toBe(count(null));
  expect(count(50)).toBe(count(0) + 1);
});
