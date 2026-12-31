import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { moveApart } from "@/components/presets/chart-scale";
import { SlopeChart } from "@/components/presets/slope-chart";
import Basic from "@/registry/examples/slope-chart/basic";
import Many from "@/registry/examples/slope-chart/many";
import Teams from "@/registry/examples/slope-chart/teams";

const data = [
  { label: "Low", before: 5, after: 10 },
  { label: "High", before: 20, after: 8 },
  { label: "Fresh", before: null, after: 12 },
];
const names = { before: "2025", after: "2026" };

test("the examples render", () => {
  render(<><Basic /><Teams /><Many /></>);
  expect(screen.getAllByRole("slider")).toHaveLength(3);
});

test("names keep their distance, their order and stay inside", () => {
  const spots = moveApart([0, 1, 2, 50, 51, 99, 100, 100], 12, 100);
  spots.slice(1).forEach((spot, index) => expect(spot - spots[index]).toBeGreaterThan(11.99));
  expect(spots[0]).toBeGreaterThanOrEqual(0);
  expect(spots.at(-1)).toBeLessThanOrEqual(100);
  expect(moveApart([10, 60], 12, 100)).toEqual([10, 60]);
});

test("the arrow keys go down the names, starting at the one in focus", () => {
  render(<SlopeChart label="Sales" data={data} names={names} focus="Low" />);
  const chart = screen.getByRole("slider");
  expect(chart.getAttribute("aria-valuetext")).toBe("Low: 2025 5, 2026 10, +5");
  fireEvent.keyDown(chart, { key: "ArrowUp" });
  expect(chart.getAttribute("aria-valuetext")).toBe("High: 2025 20, 2026 8, -12");
  fireEvent.keyDown(chart, { key: "End" });
  expect(chart.getAttribute("aria-valuetext")).toBe("Fresh: 2026 12, new");
});

test("percents change by points, whichever way they are written", () => {
  const { rerender } = render(<SlopeChart label="Share" data={[{ label: "A", before: 6, after: 17 }]} names={names} format={{ style: "unit", unit: "percent" }} />);
  expect(screen.getAllByText("+11 pts").length).toBeGreaterThan(0);
  rerender(<SlopeChart label="Share" data={[{ label: "A", before: 0.06, after: 0.07 }]} names={names} format={{ style: "percent" }} />);
  expect(screen.getAllByText("+1 pt").length).toBeGreaterThan(0);
});
