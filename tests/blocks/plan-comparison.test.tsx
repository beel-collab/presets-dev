import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { PlanComparison } from "@/components/presets/plan-comparison";
import type { CurrentPlan } from "@/components/presets/plan-comparison-sums";

const plans = [{ id: "solo", name: "Solo", month: 1000, year: 10000 }, { id: "salon", name: "Salon", month: 3000, year: 30000 }, { id: "chain", name: "Chain", month: 9000, year: 90000 }];
const current: CurrentPlan = { plan: "salon", period: "month", start: "2026-12-01", end: "2026-12-31" };
const usual = { plans, features: [{ label: "Phone", values: { solo: false, salon: true, chain: true } }], current, today: "2026-12-16", taxRate: 0 };
const button = (name: RegExp) => screen.getByRole("button", { name });

test("changes the plan people chose, and says so only after the server did", async () => {
  let finish = () => {};
  const onChangePlan = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<PlanComparison {...usual} onChangePlan={onChangePlan} onKeepPlan={vi.fn()} />);
  await userEvent.click(button(/^Change to Chain/));
  expect(onChangePlan).toHaveBeenCalledExactlyOnceWith({ plan: "chain", period: "month", start: "2026-12-16", due: 3000 });
  expect(screen.queryByText("You are on Chain")).toBeNull();
  finish();
  expect(await screen.findByText("You are on Chain")).toBeTruthy();
});

test("says when it did not work, and keeps the choice", async () => {
  render(<PlanComparison {...usual} onChangePlan={() => { throw new Error("no"); }} onKeepPlan={vi.fn()} />);
  await userEvent.click(button(/^Change to Chain/));
  expect(await screen.findByText(/You are still on Salon/)).toBeTruthy();
  expect(button(/^Change to Chain/)).toBeTruthy();
});

test("a smaller plan that was chosen before can be taken back", async () => {
  const onKeepPlan = vi.fn(async () => {});
  render(<PlanComparison {...usual} waiting={{ plan: "solo", period: "month" }} onChangePlan={vi.fn()} onKeepPlan={onKeepPlan} />);
  await userEvent.click(screen.getByRole("radio", { name: /Solo/ }));
  await userEvent.click(button(/^Keep Salon/));
  expect(onKeepPlan).toHaveBeenCalledTimes(1);
  expect(await screen.findByText("You are on Salon")).toBeTruthy();
});

test("a new plan from the server counts, and an old plan that is not sold any more does not break it", () => {
  const props = { ...usual, onChangePlan: vi.fn(), onKeepPlan: vi.fn() };
  const { rerender } = render(<PlanComparison {...props} />);
  rerender(<PlanComparison {...props} current={{ ...current, plan: "old" }} />);
  expect(button(/^Change to Chain/)).toBeTruthy();
  rerender(<PlanComparison {...props} plans={undefined} />);
  expect(screen.getByText("Loading the plans")).toBeTruthy();
});
