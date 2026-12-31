import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { BillingOverview } from "@/components/presets/billing-overview";

const card = { id: "one", last4: "4417", expires: "2027-08" };
const other = { id: "two", last4: "4242", expires: "2030-08" };
const usual = {
  plan: { name: "Team", note: "Paid every month", href: "#plan" },
  next: { day: "2027-01-21", lines: [{ label: "People", count: 8, price: 1200 }] },
  taxRate: 1900,
  card,
  invoices: [{ number: "A-2", day: "2026-12-21", amount: 13804, status: "open" as const, file: "#" }],
  problem: { invoice: "A-2", reason: "The bank declined the card.", retryOn: "2026-12-26", stopsOn: "2027-01-04" },
};
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

async function writeCard() {
  await userEvent.type(screen.getByLabelText("Card number"), "4242424242424242");
  await userEvent.type(screen.getByLabelText("Expires"), "0835");
  await userEvent.type(screen.getByLabelText("Security code"), "123");
}

test("saves the new card, pays with it, and says paid only after that", async () => {
  let finish = () => {};
  const onPay = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  const onSaveCard = vi.fn(async () => other);
  render(<BillingOverview {...usual} onPay={onPay} onSaveCard={onSaveCard} />);
  await press("Use another card");
  await writeCard();
  await press("Pay $138.04");
  await vi.waitFor(() => expect(onPay).toHaveBeenCalledExactlyOnceWith("A-2", other));
  expect(onSaveCard).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("Payment of $138.04 succeeded")).toBeNull();
  finish();
  expect(await screen.findByText("Payment of $138.04 succeeded")).toBeTruthy();
});

test("a declined card is said, and what people typed stays", async () => {
  const onPay = vi.fn();
  render(<BillingOverview {...usual} onPay={onPay} onSaveCard={() => { throw new Error("declined"); }} />);
  await press("Use another card");
  await writeCard();
  await press("Pay $138.04");
  expect(await screen.findByText(/The bank declined this card/)).toBeTruthy();
  expect(screen.getByLabelText<HTMLInputElement>("Card number").value).toBe("4242 4242 4242 4242");
  expect(onPay).not.toHaveBeenCalled();
});

test("nobody can cancel while the card is being saved, and then pay after all", async () => {
  let finish: (saved: typeof other) => void = () => {};
  render(<BillingOverview {...usual} onPay={vi.fn()} onSaveCard={() => new Promise((resolve) => (finish = resolve))} />);
  await press("Use another card");
  await writeCard();
  await press("Pay $138.04");
  await userEvent.keyboard("{Escape}");
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(screen.getByRole("dialog").hasAttribute("data-open")).toBe(true);
  finish(other);
  await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("another card from outside is shown, also after one was added here", async () => {
  const props = { ...usual, problem: null, onPay: vi.fn(), onSaveCard: async () => other };
  const { rerender } = render(<BillingOverview {...props} />);
  await press(/^Update\s*card$/);
  await writeCard();
  await press("Save card");
  expect(await screen.findByText("4242")).toBeTruthy();
  rerender(<BillingOverview {...props} card={{ id: "three", last4: "9999", expires: "2031-01" }} />);
  expect(screen.getByText("9999")).toBeTruthy();
});

test("without data it shows gray shapes", () => {
  render(<BillingOverview taxRate={1900} onPay={vi.fn()} onSaveCard={vi.fn()} />);
  expect(screen.getByText("Loading your bills")).toBeTruthy();
});
