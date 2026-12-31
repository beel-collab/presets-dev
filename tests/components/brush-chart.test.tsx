import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { BrushChart } from "@/components/presets/brush-chart";
import Basic from "@/registry/examples/brush-chart/basic";
import Hours from "@/registry/examples/brush-chart/hours";

const data = Array.from({ length: 40 }, (_, day) => ({ time: new Date(Date.UTC(2026, 10, 1 + day)).toISOString().slice(0, 10), value: day === 38 ? null : day * 10 }));

test("the examples render", () => {
  render(<><Basic /><Hours /></>);
  expect(screen.getAllByRole("slider", { name: "First moment to show" })).toHaveLength(2);
});

test("it starts with the newest moments, and the ends of the window change them", () => {
  render(<BrushChart label="Orders" data={data} show={10} />);
  expect(screen.getByText("Dec 1 – Dec 10, 2026")).toBeTruthy();
  const first = screen.getByRole("slider", { name: "First moment to show" });
  expect(first.getAttribute("aria-valuetext")).toBe("Tue, Dec 1, 2026");
  fireEvent.keyDown(first, { key: "ArrowLeft" });
  expect(screen.getByText("Nov 30 – Dec 10, 2026")).toBeTruthy();
});

test("Show all shows the whole time, and the keyboard goes on at the chart", () => {
  render(<BrushChart label="Orders" data={data} show={10} />);
  fireEvent.click(screen.getByRole("button", { name: "Show all" }));
  expect(screen.getByText("Nov 1 – Dec 10, 2026")).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("slider", { name: "Orders" }));
});

test("the arrow keys read the moments that are shown, also one without a number", () => {
  render(<BrushChart label="Orders" data={data} show={10} />);
  const chart = screen.getByRole("slider", { name: "Orders" });
  fireEvent.keyDown(chart, { key: "ArrowLeft" });
  expect(chart.getAttribute("aria-valuetext")).toBe("Wed, Dec 9, 2026: No number");
  fireEvent.keyDown(chart, { key: "Home" });
  expect(chart.getAttribute("aria-valuetext")).toBe("Tue, Dec 1, 2026: 300");
});

test("no numbers and a single one", () => {
  const { rerender } = render(<BrushChart label="Orders" data={[]} />);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
  rerender(<BrushChart label="Orders" data={data.slice(3, 4)} />);
  expect(screen.getAllByRole("slider")).toHaveLength(1);
});
