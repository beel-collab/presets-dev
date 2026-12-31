import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { ActivityRings } from "@/components/presets/activity-rings";
import Basic from "@/registry/examples/activity-rings/basic";
import Today from "@/registry/examples/activity-rings/today";

const goals = [
  { label: "Walk", goal: 100, unit: "steps" },
  { label: "Read", goal: 30, format: { style: "unit", unit: "minute" } as const },
];
const days = [{ label: "Mon", values: [120, 30] }, { label: "Tue", values: [40, 0] }, { label: "Wed" }];

test("the examples render", () => {
  render(<><Basic /><Today /></>);
  fireEvent.click(screen.getByRole("radio", { name: "Wed, 3 of 3 done" }));
  expect(screen.getByRole("heading", { name: "Wednesday" })).toBeTruthy();
});

test("starts at the last day with numbers and says what is left", () => {
  render(<ActivityRings label="Goals" goals={goals} days={days} />);
  expect(screen.getByRole("radio", { name: "Tue, 0 of 2 done" }).getAttribute("aria-checked")).toBe("true");
  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Walk60 steps left40 of 100 steps", "Read30 min left0 of 30 min"]);
  expect(screen.getByRole("radio", { name: "Wed, not yet" }).getAttribute("aria-disabled")).toBe("true");
});

test("one thing left is not written as many", () => {
  const { rerender } = render(<ActivityRings label="Goals" goals={[{ label: "Reviews", goal: 4, unit: "reviews", one: "review" }]} days={[{ label: "Mon", values: [3] }]} />);
  expect(screen.getByText("1 review left")).toBeTruthy();
  rerender(<ActivityRings label="Goals" goals={[{ label: "Reviews", goal: 4, unit: "reviews" }]} days={[{ label: "Mon", values: [3] }]} />);
  expect(screen.getByText("1 left")).toBeTruthy();
});

test("picking a day shows it and tells about it", () => {
  const onDayChange = vi.fn();
  render(<ActivityRings label="Goals" goals={goals} days={days} onDayChange={onDayChange} />);
  fireEvent.click(screen.getByRole("radio", { name: "Mon, 2 of 2 done" }));
  expect(onDayChange).toHaveBeenCalledWith(0);
  expect(screen.getAllByText("Done")).toHaveLength(2);
});
