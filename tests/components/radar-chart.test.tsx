import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { RadarChart } from "@/components/presets/radar-chart";

const data = [
  { label: "Speed", values: [92, 68, 10] },
  { label: "Battery", values: [58, null, 20] },
  { label: "Screen", values: [88, 76, 30] },
];
/** What people see, without the hidden table. */
const seen = (name: string) => screen.getByText(name, { selector: "span" }).parentElement!.textContent;

test("each measure shows its numbers, and a line where there is none", () => {
  render(<RadarChart label="Results" data={data.map(({ label, values }) => ({ label, values: values.slice(0, 2) }))} series={["One", "Two"]} />);
  expect(seen("Speed")).toBe("Speed9268");
  expect(seen("Battery")).toBe("Battery58–");
});

test("with three profiles, the names below get the numbers of the measure people are at", () => {
  render(<RadarChart label="Results" data={data} series={["One", "Two", "Three"]} />);
  fireEvent.keyDown(screen.getByRole("slider"), { key: "End" });
  expect(seen("Three")).toBe("Three30");
});
