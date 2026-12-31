import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { WaffleChart } from "@/components/presets/waffle-chart";
import Basic from "@/registry/examples/waffle-chart/basic";
import Goal from "@/registry/examples/waffle-chart/goal";
import People from "@/registry/examples/waffle-chart/people";

const count = (selector: string) => screen.getByRole("slider").querySelectorAll(selector).length;

test("the examples render", () => {
  render(<><Basic /><People /><Goal /></>);
  expect(screen.getAllByRole("slider")).toHaveLength(3);
});

test("there are always a hundred, also when the shares do not divide well", () => {
  render(<WaffleChart label="Votes" data={["A", "B", "C"].map((label) => ({ label, value: 1 }))} />);
  expect(count("svg")).toBe(100);
  expect([count(".fill-chart-1"), count(".fill-chart-2"), count(".fill-chart-3")]).toEqual([34, 33, 33]);
});

test("with a total, the rest stays empty", () => {
  render(<WaffleChart label="Seats" data={[{ label: "Taken", value: 30 }]} total={40} names={{ rest: "Free", total: "All" }} />);
  expect([count(".fill-chart-1"), count(".fill-input")]).toEqual([75, 25]);
  expect(screen.getByRole("row", { name: "Free 10 25%" })).toBeTruthy();
});

test("the arrow keys bring one part forward", () => {
  render(<WaffleChart label="Votes" data={[{ label: "Yes", value: 60 }, { label: "No", value: 40 }]} />);
  const chart = screen.getByRole("slider");
  fireEvent.keyDown(chart, { key: "ArrowDown" });
  expect(chart.getAttribute("aria-valuetext")).toBe("No: 40%, 40");
  expect(count(".opacity-25")).toBe(60);
});
