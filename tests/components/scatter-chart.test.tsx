import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ScatterChart } from "@/components/presets/scatter-chart";
import { placeNames } from "@/components/presets/chart-scale";
import Basic from "@/registry/examples/scatter-chart/basic";
import Sizes from "@/registry/examples/scatter-chart/sizes";
import Trail from "@/registry/examples/scatter-chart/trail";

const data = [
  { label: "Late", x: 9, y: 2, group: "A" },
  { label: "Early", x: 1, y: 5, group: "B" },
  { label: "Middle", x: 4, y: 3, group: "A" },
];
const names = { x: "Hours", y: "Rating" };

test("the examples render", () => {
  render(<><Basic /><Sizes /><Trail /></>);
  expect(screen.getAllByRole("slider")).toHaveLength(3);
});

test("the arrow keys go from left to right, whatever the order of the data", () => {
  render(<ScatterChart label="Work" data={data} names={names} />);
  const chart = screen.getByRole("slider");
  expect(chart.getAttribute("aria-valuetext")).toBe("Early, B: Hours 1, Rating 5");
  fireEvent.keyDown(chart, { key: "ArrowRight" });
  expect(chart.getAttribute("aria-valuetext")).toBe("Middle, A: Hours 4, Rating 3");
  fireEvent.keyDown(chart, { key: "End" });
  expect(chart.getAttribute("aria-valuetext")).toContain("Late");
});

test("a trail keeps the order of the data", () => {
  render(<ScatterChart label="Work" data={data.map(({ label, x, y }) => ({ label, x, y }))} names={names} trail />);
  expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toContain("Late");
});

test("hiding a group takes its points away and leaves the scale alone", () => {
  const { container } = render(<ScatterChart label="Work" data={data} names={names} />);
  const place = () => container.querySelector("svg svg:last-of-type")!.getAttribute("x");
  const before = place();
  fireEvent.click(screen.getByRole("button", { name: "B" }));
  expect(screen.getByRole("slider").getAttribute("aria-valuemax")).toBe("2");
  expect(place()).toBe(before);
  fireEvent.click(screen.getByRole("button", { name: "A" }));
  expect(screen.getByText("Pick a group to show")).toBeTruthy();
});

test("names never cover each other", () => {
  const spots = placeNames(Array.from({ length: 12 }, () => ({ x: 100, y: 100, r: 5, text: "The same place" })), [], { width: 300, height: 200 });
  const boxes = spots.flatMap((spot) => (spot ? [spot] : []));
  expect(boxes.length).toBeGreaterThan(1);
  expect(boxes.length).toBeLessThan(12);
});
