import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { Features } from "@/components/presets/features";
import { Hero } from "@/components/presets/hero";
import { Pricing, type PricingPlan } from "@/components/presets/pricing";

const plan = (name: string, rest: Partial<PricingPlan>): PricingPlan => ({ name, description: `About ${name}`, features: ["One thing"], action: { label: `Choose ${name}`, href: `/${name}` }, ...rest });
// The panel that fades out is still there for a moment, but nobody can use it.
const card = (name: string) => within(screen.getAllByRole("heading", { name }).find((title) => !title.closest("[inert]"))?.closest("li") as HTMLElement);
const yearly = () => screen.getByRole("tab", { name: /^Yearly/ });

test("the hero shows only what it gets", () => {
  const { rerender } = render(<Hero title="Fresh bread every morning" />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Fresh bread every morning");
  expect(screen.queryByRole("link")).toBeNull();
  rerender(
    <Hero title="Fresh bread" text="Since six." action={{ label: "See the menu", href: "/menu" }} second={{ label: "Find us", href: "/find-us" }} picture={<img src="/bread.jpg" alt="A loaf" />}>
      Closed on Mondays.
    </Hero>,
  );
  expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["/menu", "/find-us"]);
  expect(screen.getByRole("img", { name: "A loaf" })).toBeTruthy();
  expect(screen.getByText("Closed on Mondays.")).toBeTruthy();
});

test("features with a picture come first, and an empty group leaves no list", () => {
  const small = { title: "Rye", description: "Dark." };
  const { rerender } = render(<Features title="What we bake" features={[small, { title: "Cake", description: "Sweet.", picture: <img src="/cake.jpg" alt="A cake" /> }]} />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((title) => title.textContent)).toEqual(["Cake", "Rye"]);
  expect(screen.getAllByRole("list")).toHaveLength(2);
  rerender(<Features title="What we bake" features={[small]} />);
  expect(screen.getAllByRole("list")).toHaveLength(1);
});

test("pricing works out the year, and what it saves", async () => {
  render(<Pricing title="Prices" plans={[plan("Free", { monthly: 0 }), plan("Team", { monthly: 1950, yearly: 1560 })]} />);
  expect(card("Team").getByText("$19.50")).toBeTruthy();
  expect(yearly().textContent).toBe("YearlySave 20%");
  await userEvent.click(yearly());
  expect(card("Team").getByText("$15.60")).toBeTruthy();
  expect(card("Team").getByText("$187.20 billed once a year")).toBeTruthy();
  expect(card("Free").getByText("$0")).toBeTruthy();
  expect(card("Free").getByText("Free forever")).toBeTruthy();
});

test("the note about a year never promises too much", async () => {
  const { rerender } = render(<Pricing title="Prices" plans={[plan("A", { monthly: 1000, yearly: 667 }), plan("B", { monthly: 1000 })]} />);
  expect(yearly().textContent).toBe("YearlySave up to 33%");
  await userEvent.click(yearly());
  expect(card("B").getByText("Billed every month")).toBeTruthy();
  rerender(<Pricing title="Prices" plans={[plan("A", { monthly: 1000, yearly: 1000 })]} />);
  expect(yearly().textContent).toBe("Yearly");
});

test("without yearly prices there is no switch, and words can stand in for a price", () => {
  render(<Pricing title="Prices" currency="JPY" plans={[plan("Shop", { monthly: 1200 }), plan("Chain", { price: "Let’s talk" })]}>With tax.</Pricing>);
  expect(screen.queryByRole("tab")).toBeNull();
  expect(card("Shop").getByText("¥1,200")).toBeTruthy();
  expect(card("Chain").getByText("Let’s talk")).toBeTruthy();
  expect(card("Chain").queryByText(/per month|Billed/)).toBeNull();
  expect(screen.getByText("With tax.")).toBeTruthy();
});

test("a price for one evening says nothing about months", () => {
  render(<Pricing title="Dinners" plans={[plan("Short", { amount: 5200, per: "per person" }), plan("Long", { amount: 7850 })]} />);
  expect(card("Short").getByText("$52")).toBeTruthy();
  expect(card("Short").getByText("per person")).toBeTruthy();
  expect(card("Long").getByText("$78.50")).toBeTruthy();
  expect(screen.queryByText(/month|Billed/)).toBeNull();
  expect(screen.queryByRole("tab")).toBeNull();
});
