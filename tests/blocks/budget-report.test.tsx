import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { BudgetReport } from "@/components/presets/budget-report";

const months = ["2026-10", "2026-11", "2026-12"];
const line = (name: string, spent: number[]) => ({ name, planned: [100, 100, 100], spent });
const areas = [
  { name: "Food", lines: [line("Soup", [100, 100])] },
  { name: "Trips", lines: [line("Bus", [180, 190])] },
];
const area = (name: string) => screen.getByRole("button", { name: new RegExp(name) });

test("the area that is most over the plan is open, also when the numbers come after loading", async () => {
  const { rerender } = render(<BudgetReport title="Club" />);
  expect(screen.getByText("Loading the budget")).toBeTruthy();
  rerender(<BudgetReport title="Club" months={months} areas={areas} />);
  expect(area("Trips").getAttribute("aria-expanded")).toBe("true");
  await userEvent.click(area("Trips"));
  expect(area("Trips").getAttribute("aria-expanded")).toBe("false");
});

test("an empty list says there is no budget", () => {
  render(<BudgetReport title="Club" months={months} areas={[]} />);
  expect(screen.getByText("No budget yet")).toBeTruthy();
});

test("when the year is over, what is over the plan is red, and nothing is to come", () => {
  render(<BudgetReport title="Club" months={months} areas={[{ name: "Trips", lines: [line("Bus", [100, 100, 250])] }]} />);
  const cut = (look: string) => area("Trips").querySelector<HTMLElement>(`.${look}`)!.style.clipPath.split(" ");
  // The blue part ends where the red part starts, at the plan.
  expect(100 - parseFloat(cut("bg-chart-1")[1])).toBeCloseTo(parseFloat(cut("bg-destructive")[3]));
  expect(screen.queryByText("To come")).toBeNull();
});
