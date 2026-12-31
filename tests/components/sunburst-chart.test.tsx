import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { SunburstChart } from "@/components/presets/sunburst-chart";
import { placeParts } from "@/components/presets/sunburst-chart-shape";
import Basic from "@/registry/examples/sunburst-chart/basic";

const data = [
  { label: "Team", parts: [{ label: "Wages", parts: [{ label: "Shop", value: 30 }, { label: "Office", value: 10 }] }, { label: "Courses", value: 20 }] },
  { label: "Rent", value: 40 },
  { label: "Gifts", value: 0 },
];

test("a part is the sum of what is inside, and gets its place on the circle", () => {
  const [team, rent, ...more] = placeParts(data);
  expect(team).toMatchObject({ value: 60, start: 0, end: 0.6, inside: 2 });
  expect(rent).toMatchObject({ value: 40, start: 0.6, end: 1, inside: 0 });
  expect(more).toEqual([]);
  expect(team.parts[1]).toMatchObject({ label: "Courses", end: 0.6, tone: 0 });
  expect(team.parts[1].start).toBeCloseTo(0.4);
});

test("the keyboard goes in and comes back to where it was", async () => {
  render(<SunburstChart label="Costs" data={data} />);
  screen.getByRole("button", { name: /^Team/ }).focus();
  await userEvent.keyboard("{Enter}");
  expect(document.activeElement?.textContent).toContain("Wages");
  expect(screen.getByRole("status").textContent).toBe("Team, 60, 2 parts inside");
  await userEvent.keyboard("{Enter}");
  // Nothing opens further in here, so the way back has the focus.
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Back to Team" }));
  await userEvent.keyboard("{Escape}{Escape}");
  expect(document.activeElement?.textContent).toContain("Team");
});

test("a press on a thin ring opens the part around it", () => {
  const { container } = render(<SunburstChart label="Costs" data={data} rings={3} />);
  fireEvent.click(container.querySelector("[data-slice=Shop]")!);
  expect(screen.getByRole("status").textContent).toBe("Wages, 40, 2 parts inside");
});

test("goes back when new data has no such part, and works with nothing", async () => {
  const { rerender } = render(<SunburstChart label="Costs" data={data} />);
  await userEvent.click(screen.getByRole("button", { name: /^Team/ }));
  rerender(<SunburstChart label="Costs" data={[{ label: "Rent", value: 5 }]} />);
  expect(screen.queryByRole("button", { name: /^Back/ })).toBeNull();
  rerender(<SunburstChart label="Costs" data={[]} />);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
  render(<Basic />);
  expect(screen.getByRole("button", { name: /^Cloud/ })).toBeTruthy();
});
