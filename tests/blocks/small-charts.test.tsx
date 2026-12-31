import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SmallCharts } from "@/components/presets/small-charts";

const days = ["2026-12-21", "2026-12-22", "2026-12-23"];
const series = [
  { name: "Harbor", values: [4, 5, 9] },
  { name: "Station", values: [4, null, 5] },
];

test("shows the charts it gets, with and without a normal range", () => {
  const { rerender } = render(<SmallCharts title="Fridges" days={days} series={series} normal={[2, 8]} />);
  expect(screen.getAllByText("Harbor").length).toBeTruthy();
  rerender(<SmallCharts title="Fridges" days={days} series={series} />);
  expect(screen.getAllByText("Station").length).toBeTruthy();
});

test("without data it shows gray shapes, and an empty list says there is nothing", () => {
  const { rerender, container } = render(<SmallCharts title="Fridges" />);
  expect(container.querySelector("[aria-busy=true]")).toBeTruthy();
  rerender(<SmallCharts title="Fridges" days={days} series={[]} />);
  expect(container.querySelector("[aria-busy=true]")).toBeNull();
  expect(screen.queryByText("Harbor")).toBeNull();
});
