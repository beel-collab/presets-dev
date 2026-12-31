import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { ChartRangePicker } from "@/components/presets/chart-range-picker";
import Basic from "@/registry/examples/chart-range-picker/basic";
import UseDays from "@/registry/examples/chart-range-picker/use-days";

// 10 a day in the first half, 20 a day in the second.
const data = Array.from({ length: 20 }, (_, day) => ({ time: `2026-12-${String(day + 1).padStart(2, "0")}`, value: day < 10 ? 10 : 20 }));

test("it adds up the newest days and compares them with the days before", () => {
  render(<ChartRangePicker label="Orders" data={data} choices={[5, 10]} defaultDays={10} />);
  expect(screen.getByText("200")).toBeTruthy();
  expect(screen.getByText("100%")).toBeTruthy();
  expect(screen.getByText("vs the 10 days before")).toBeTruthy();
  fireEvent.click(screen.getByRole("radio", { name: "5 days" }));
  expect(screen.getByText("Dec 16 – Dec 20, 2026")).toBeTruthy();
  expect(screen.getByText("No change")).toBeTruthy();
});

test("keys move an end, and the days come back with both ends included", () => {
  const change = vi.fn();
  render(<ChartRangePicker label="Orders" data={data} choices={[]} defaultDays={10} onValueChange={change} />);
  const [first, last] = screen.getAllByRole("slider");
  expect([first, last].map((end) => end.getAttribute("aria-valuetext"))).toEqual(["Fri, Dec 11, 2026", "Sun, Dec 20, 2026"]);
  fireEvent.keyDown(first, { key: "ArrowLeft" });
  expect(change).toHaveBeenLastCalledWith({ from: "2026-12-10", to: "2026-12-20" });
  expect(screen.getByText("No earlier days to compare with")).toBeTruthy();
});

test("the days can be kept outside, and an average leaves out missing numbers", () => {
  render(<ChartRangePicker label="Orders" data={[...data.slice(0, 12), { time: "2026-12-13", value: null }]} value={{ from: "2026-12-11", to: "2026-12-13" }} by="average" />);
  expect(screen.getByText("Dec 11 – Dec 13, 2026")).toBeTruthy();
  expect(screen.getByText("20", { selector: "p" })).toBeTruthy();
});

test("the examples and an empty one", () => {
  render(<><Basic /><UseDays /><ChartRangePicker label="Orders" data={[]} /></>);
  fireEvent.click(screen.getByRole("radio", { name: "November" }));
  expect(screen.getByText("Nov 1 – Nov 30, 2026")).toBeTruthy();
  expect(screen.getByText("No numbers yet")).toBeTruthy();
});
