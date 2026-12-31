import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { UpgradePrompt } from "@/components/presets/upgrade-prompt";
import type { CurrentPlan } from "@/components/presets/plan-comparison-sums";

const current: CurrentPlan = { plan: "team", period: "month", start: "2026-12-01", end: "2026-12-31" };
const usual = {
  billingHref: "/billing",
  name: "Costs",
  title: "See what each day costs",
  text: "Team has no costs.",
  gets: ["Costs"],
  plans: [{ id: "team", name: "Team", month: 1000, year: 10000 }, { id: "business", name: "Business", month: 2000, year: 20000 }],
  current,
  to: "business",
  people: 3,
  today: "2026-12-16",
  taxRate: 0,
};

test("upgrades with the amount people saw, and opens the locked part only after that", async () => {
  let finish = () => {};
  const onUpgrade = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<UpgradePrompt {...usual} onUpgrade={onUpgrade}>The costs</UpgradePrompt>);
  await userEvent.click(screen.getByRole("button", { name: "Upgrade and pay $15.00" }));
  expect(onUpgrade).toHaveBeenCalledExactlyOnceWith({ plan: "business", people: 3, due: 1500 });
  expect(screen.queryByText("The costs")).toBeNull();
  finish();
  expect(await screen.findByText("The costs")).toBeTruthy();
});

test("says when the payment did not work", async () => {
  render(<UpgradePrompt {...usual} onUpgrade={() => { throw new Error("no"); }} />);
  await userEvent.click(screen.getByRole("button", { name: /^Upgrade/ }));
  expect(await screen.findByText(/You are still on Team, and nothing was charged/)).toBeTruthy();
});

test("offers to ask somebody only when the question goes somewhere", async () => {
  const onAsk = vi.fn(async () => {});
  const { rerender } = render(<UpgradePrompt {...usual} askName="Lena Hoff" onUpgrade={vi.fn()} />);
  expect(screen.queryByRole("button", { name: "Ask Lena Hoff" })).toBeNull();
  rerender(<UpgradePrompt {...usual} askName="Lena Hoff" onUpgrade={vi.fn()} onAsk={onAsk} />);
  await userEvent.click(screen.getByRole("button", { name: "Ask Lena Hoff" }));
  expect(onAsk).toHaveBeenCalledTimes(1);
  expect(await screen.findByText("We asked Lena Hoff")).toBeTruthy();
});

test("shows the limit, and what the bigger plan has room for", () => {
  const { rerender } = render(<UpgradePrompt {...usual} limit={{ label: "exports", used: 50, max: 50, next: 2000 }} onUpgrade={vi.fn()} />);
  expect(screen.getByText("50 of 50 exports used")).toBeTruthy();
  expect(screen.getByText("2,000 with Business")).toBeTruthy();
  rerender(<UpgradePrompt {...usual} limit={{ label: "exports", used: 50, max: 50 }} onUpgrade={vi.fn()} />);
  expect(screen.getByText("No limit with Business")).toBeTruthy();
});
