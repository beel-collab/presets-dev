import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { ChartReplay } from "@/components/presets/chart-replay";

const moments = [
  { name: "November 2026", short: "Nov" },
  { name: "December 2026", short: "Dec" },
];
const series = [
  { name: "Vanilla", values: [10, 30] },
  { name: "Lemon", values: [20, 15] },
];
const usual = { title: "Flavors", unit: "scoops" };
const row = (name: string) => screen.getByRole("button", { name: new RegExp(name) }).getAttribute("aria-pressed");

test("without numbers it shows gray shapes, and then opens at the last moment with the chosen row", () => {
  const { rerender } = render(<ChartReplay {...usual} />);
  expect(screen.getByText("Loading the numbers")).toBeTruthy();
  rerender(<ChartReplay {...usual} moments={moments} series={series} follow="Lemon" />);
  expect(screen.getByRole("list", { name: "Ranking in December 2026" })).toBeTruthy();
  expect(row("Lemon")).toBe("true");
});

test("follows the row people press", async () => {
  render(<ChartReplay {...usual} moments={moments} series={series} />);
  expect(row("Vanilla")).toBe("true");
  await userEvent.click(screen.getByRole("button", { name: /Lemon/ }));
  expect(row("Lemon")).toBe("true");
});

test("an empty list says there are no numbers", () => {
  render(<ChartReplay {...usual} moments={[]} series={[]} />);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
});
