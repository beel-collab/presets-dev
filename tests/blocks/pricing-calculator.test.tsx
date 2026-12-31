import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { PricingCalculator } from "@/components/presets/pricing-calculator";

const uses = [{ name: "guests", one: "guest", min: 0, max: 100, step: 1, start: 10 }];
const plans = [
  { name: "Small", month: 1000, year: 800, uses: [{ included: 10, month: 100, year: 100, pack: 1 }] },
  { name: "Large", month: 2000, year: 1600, uses: [{ included: 100, month: 0, year: 0, pack: 1 }] },
];
const link = () => screen.getByRole("link", { name: /^Choose/ }).getAttribute("href");

test("the link to sign up has the plan and the numbers people chose", async () => {
  render(<PricingCalculator uses={uses} plans={plans} signUpHref="/start?from=prices" />);
  expect(link()).toBe("/start?from=prices&plan=Small&period=month&guests=10");
  await userEvent.click(screen.getByRole("radio", { name: "Yearly" }));
  expect(link()).toContain("period=year");
});

test("the same uses in a new list keep the number, and other uses start again", async () => {
  const { rerender } = render(<PricingCalculator signUpHref="/start" uses={uses} plans={plans} />);
  await userEvent.click(screen.getByRole("button", { name: /^(Increase|One more|More)/ }));
  expect(link()).toContain("guests=11");
  rerender(<PricingCalculator signUpHref="/start" uses={[{ ...uses[0] }]} plans={plans} />);
  expect(link()).toContain("guests=11");
  const two = [uses[0], { ...uses[0], name: "rooms", one: "room", start: 5 }];
  rerender(<PricingCalculator signUpHref="/start" uses={two} plans={plans.map((plan) => ({ ...plan, uses: [plan.uses[0], plan.uses[0]] }))} />);
  expect(link()).toContain("guests=10&rooms=5");
});
