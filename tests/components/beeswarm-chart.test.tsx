import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { BeeswarmChart } from "@/components/presets/beeswarm-chart";
import { packRow, packRows } from "@/components/presets/beeswarm-layout";
import Basic from "@/registry/examples/beeswarm-chart/basic";
import Few from "@/registry/examples/beeswarm-chart/few";
import Wide from "@/registry/examples/beeswarm-chart/wide";

const data = [
  { label: "C", value: 30, group: "Two" },
  { label: "A", value: 10, group: "One" },
  { label: "B", value: 20, group: "One" },
  { label: "D", value: 40, group: "Two" },
];

test("the examples render", () => {
  render(<><Basic /><Wide /><Few /></>);
  expect(screen.getAllByRole("slider")).toHaveLength(3);
  fireEvent.click(screen.getByRole("radio", { name: "By plan" }));
  expect(screen.getAllByText("Middle").length).toBeGreaterThan(2);
});

test("no two dots touch", () => {
  const places = Array.from({ length: 200 }, (_, index) => (index * 7) % 60);
  const offsets = packRow(places, 4);
  places.forEach((x, a) => places.slice(a + 1).forEach((other, b) => expect(Math.hypot(x - other, offsets[a] - offsets[a + 1 + b])).toBeGreaterThan(7.9)));
});

test("a crowd that does not fit stays inside its height", () => {
  const { r, packed } = packRows([Array.from({ length: 500 }, () => 50)], 100);
  expect(Math.max(...packed[0].map(Math.abs)) + r).toBeLessThanOrEqual(50.01);
});

test("people hear where one stands in the crowd", () => {
  render(<BeeswarmChart label="Time" data={data} names={{ value: "Minutes" }} />);
  const chart = screen.getByRole("slider");
  fireEvent.keyDown(chart, { key: "End" });
  expect(chart.getAttribute("aria-valuetext")).toBe("D, Two: 40, higher than 75% of all");
  expect(screen.getByText("Higher than 75% of all")).toBeTruthy();
});

test("apart shows the middle of each group", () => {
  render(<BeeswarmChart label="Time" data={data} names={{ value: "Minutes", middle: "Median" }} groups={["One", "Two"]} apart />);
  expect(screen.getAllByText("Median").map((word) => word.textContent)).toEqual(["Median 15", "Median 35"]);
});
