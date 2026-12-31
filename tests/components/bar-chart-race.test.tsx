import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { BarChartRace } from "@/components/presets/bar-chart-race";
import Basic from "@/registry/examples/bar-chart-race/basic";
import Money from "@/registry/examples/bar-chart-race/money";

const data = [
  { name: "Red", values: [30, 20, 10] },
  { name: "Blue", values: [10, 25, 40] },
  { name: "Green", values: [null, 5, 15] },
];
const shown = () => within(screen.getByRole("list")).getAllByRole("listitem");
const top = (name: string) => screen.getByText(name, { selector: "li *" }).closest("li")!.style.transform;

test("it starts at the newest moment, and the time line goes to another one", () => {
  render(<BarChartRace label="Votes" data={data} moments={["2024", "2025", "2026"]} />);
  expect(top("Blue")).toBe("translateY(0px)");
  const line = screen.getByRole("slider", { name: "Moment" });
  expect(line.getAttribute("aria-valuetext")).toBe("2026: Blue 40, Green 15, Red 10");
  fireEvent.change(line, { target: { value: "0" } });
  expect(top("Red")).toBe("translateY(0px)");
  expect(screen.getByRole("list", { name: "Votes, 2024" })).toBeTruthy();
  // Green was not there in 2024.
  expect(shown()).toHaveLength(2);
});

test("only the largest bars are shown", () => {
  render(<BarChartRace label="Votes" data={data} moments={["2024", "2025", "2026"]} most={2} />);
  expect(shown().map((row) => row.textContent)).toEqual(["Blue40", "Green15"]);
});

test("a press plays and another one pauses", () => {
  render(<BarChartRace label="Votes" data={data} moments={["2024", "2025", "2026"]} />);
  fireEvent.click(screen.getByRole("button", { name: "Play" }));
  fireEvent.click(screen.getByRole("button", { name: "Pause" }));
  expect(screen.getByRole("status").textContent).toBe("2024: Red 30, Blue 10");
});

test("the examples and an empty one", () => {
  render(<><Basic /><Money /><BarChartRace label="Votes" data={[]} moments={[]} /></>);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
});
