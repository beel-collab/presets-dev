import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { StreamChart } from "@/components/presets/stream-chart";
import Basic from "@/registry/examples/stream-chart/basic";
import Focus from "@/registry/examples/stream-chart/focus";

const data = [
  { label: "Jan", values: [10, 30] },
  { label: "Feb", values: [20, 20] },
  { label: "Mar", values: [30, 10] },
];

test("the examples render", () => {
  render(<><Basic /><Focus /></>);
  expect(screen.getAllByRole("slider")).toHaveLength(2);
});

test("the arrow keys read all numbers of one moment", () => {
  render(<StreamChart label="Mix" data={data} series={["A", "B"]} />);
  const chart = screen.getByRole("slider");
  expect(chart.getAttribute("aria-valuetext")).toBe("Mar: A 30, B 10, total 40");
  fireEvent.keyDown(chart, { key: "ArrowLeft" });
  expect(chart.getAttribute("aria-valuetext")).toBe("Feb: A 20, B 20, total 40");
  expect(screen.getByText("40 in total")).toBeTruthy();
});

test("a name brings its layer into focus and back, and only then there is a scale", () => {
  const onFocusChange = vi.fn();
  render(<StreamChart label="Mix" data={data} series={["A", "B"]} onFocusChange={onFocusChange} />);
  const name = screen.getByRole("button", { name: "B" });
  fireEvent.click(name);
  expect(onFocusChange).toHaveBeenLastCalledWith("B");
  expect(name.getAttribute("aria-pressed")).toBe("true");
  fireEvent.keyDown(screen.getByRole("slider"), { key: "Home" });
  expect(screen.getByText("75% of 40")).toBeTruthy();
  fireEvent.click(name);
  expect(onFocusChange).toHaveBeenLastCalledWith(undefined);
});
