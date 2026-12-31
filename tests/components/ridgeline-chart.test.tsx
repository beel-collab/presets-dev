import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { RidgelineChart } from "@/components/presets/ridgeline-chart";
import { countBelow, getHill, quantile } from "@/components/presets/ridgeline-chart-math";
import Basic from "@/registry/examples/ridgeline-chart/basic";

test("the median, the middle half and the share below a number", () => {
  const sorted = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  expect([quantile(sorted, 0.25), quantile(sorted, 0.5), quantile([1, 2], 0.5)]).toEqual([3, 5, 1.5]);
  expect([countBelow(sorted, 0), countBelow(sorted, 4), countBelow(sorted, 4.5), countBelow(sorted, 99)]).toEqual([0, 4, 4, 9]);
});

test("a hill is highest where the numbers are, and all hills have the same area", () => {
  const narrow = getHill([48, 49, 50, 50, 51, 52], 0, 100);
  const wide = getHill([20, 35, 50, 50, 65, 80], 0, 100);
  expect(narrow.indexOf(Math.max(...narrow))).toBe(48);
  const area = (hill: number[]) => hill.reduce((sum, size) => sum + size, 0);
  expect(area(narrow) / area(wide)).toBeCloseTo(1, 1);
  // Numbers at the very start do not sink away there.
  const start = getHill([0, 0, 1, 1, 2, 3], 0, 100);
  expect(start[0]).toBeGreaterThan(start[4]);
});

test("the arrows go through the rows", () => {
  render(<RidgelineChart label="Waits" data={[{ label: "May", values: [30, 10, 20] }, { label: "June", values: [] }]} />);
  const chart = screen.getByRole("slider", { name: "Waits" });
  expect(chart.getAttribute("aria-valuetext")).toBe("May: Median 20, Middle half 15–25");
  fireEvent.keyDown(chart, { key: "ArrowDown" });
  expect(chart.getAttribute("aria-valuetext")).toBe("June: No numbers");
});

test("works with nothing, with one number, and with its example", () => {
  render(<RidgelineChart label="A" data={[]} />);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
  render(<RidgelineChart label="One" data={[{ label: "May", values: [5] }]} />);
  expect(screen.getByRole("slider", { name: "One" }).innerHTML).not.toContain("NaN");
  render(<Basic />);
});
