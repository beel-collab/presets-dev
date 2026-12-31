import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { type Candle, CandlestickChart } from "@/components/presets/candlestick-chart";
import { getAverage, groupCandles, pickUnit } from "@/components/presets/candlestick-chart-math";
import Basic from "@/registry/examples/candlestick-chart/basic";

const at = (day: number): Candle => ({ time: new Date(Date.UTC(2026, 10, 2 + day)).toISOString().slice(0, 10), open: 10 + day, high: 13 + day, low: 9 + day, close: 12 + day, volume: 1000 });
const month = Array.from({ length: 30 }, (_, day) => at(day));

test("a week becomes one candle with the right prices", () => {
  const [first, second] = groupCandles(month, "week");
  expect(first).toMatchObject({ time: "2026-11-02", open: 10, high: 19, low: 9, close: 18, volume: 7000, from: 0, to: 6 });
  expect(second).toMatchObject({ open: 17, from: 7, to: 13 });
  expect(pickUnit(month, 10)).toBe("one");
  expect(pickUnit(month, 1)).toBe("week");
});

test("the average starts where there are enough prices", () => {
  expect(getAverage(month.slice(0, 4), 3)).toEqual([undefined, undefined, 13, 14]);
});

test("the arrows read each candle, and go on past the edge when zoomed in", () => {
  render(<CandlestickChart label="Price" data={month} zoom show={10} />);
  const chart = screen.getByRole("slider", { name: "Price" });
  expect(chart.getAttribute("aria-valuetext")).toBe("Tue, Dec 1, 2026: Open 39, High 42, Low 38, Close 41, Volume 1K");
  expect(chart.getAttribute("aria-valuemax")).toBe("10");
  fireEvent.keyDown(chart, { key: "Home" });
  expect(chart.getAttribute("aria-valuetext")).toContain("Nov 22");
  fireEvent.keyDown(chart, { key: "ArrowLeft" });
  expect(chart.getAttribute("aria-valuetext")).toContain("Nov 21");
});

test("minus shows more, and reset goes back", () => {
  render(<CandlestickChart label="Price" data={month} zoom show={12} />);
  const chart = screen.getByRole("slider", { name: "Price" });
  fireEvent.keyDown(chart, { key: "-" });
  expect(Number(chart.getAttribute("aria-valuemax"))).toBeGreaterThan(12);
  fireEvent.click(screen.getByRole("button", { name: "Reset zoom" }));
  expect(chart.getAttribute("aria-valuemax")).toBe("12");
});

test("works with nothing, with one candle, and with its example", () => {
  render(<CandlestickChart label="Price" data={[]} />);
  expect(screen.getByText("No prices yet")).toBeTruthy();
  render(<CandlestickChart label="One" data={[{ time: "2026-12-21", open: 5, high: 5, low: 5, close: 5 }]} zoom />);
  expect(screen.getByRole("slider", { name: "One" }).getAttribute("aria-valuetext")).not.toContain("Volume");
  render(<Basic />);
  expect(screen.getByRole("slider", { name: "Share price of Alder Cloud" })).toBeTruthy();
});
