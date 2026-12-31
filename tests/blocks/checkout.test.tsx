import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Checkout, type Delivery } from "@/components/presets/checkout";
import type { OrderCode } from "@/components/presets/checkout-sums";

const items = [{ id: "mug", name: "Mug", price: 2800, count: 2 }];
const deliveries: Delivery[] = [
  { id: "post", name: "Post", price: 500, from: "2026-12-30", to: "2026-12-30" },
  { id: "shop", name: "Pick up", price: 0, from: "2026-12-27", to: "2026-12-27", pickUp: "14 Mill Lane." },
];
const saveCard = vi.fn(async () => ({ id: "card-1", last4: "4242", expires: "2035-08" }));
const usual = { items, deliveries, taxRate: 825, onSaveCard: saveCard, shopHref: "/shop" };
const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);

async function fillIn() {
  await userEvent.click(screen.getByRole("radio", { name: /^Pick up/ }));
  for (const [name, text] of [["Email", "lena@presets.example"], ["Full name", "Lena Hoff"], ["Card number", "4242424242424242"], ["Expires", "0835"], ["Security code", "123"]]) await userEvent.type(field(name), text);
}
const pay = () => userEvent.click(screen.getByRole("button", { name: /^Pay/ }));

test("sends the order once, with the id of the card, and thanks after it is paid", async () => {
  let finish: (order: { number: string }) => void = () => {};
  const onOrder = vi.fn(() => new Promise<{ number: string }>((resolve) => (finish = resolve)));
  const { rerender } = render(<Checkout {...usual} onOrder={onOrder} />);
  await fillIn();
  await pay();
  await vi.waitFor(() => expect(onOrder).toHaveBeenCalledTimes(1));
  expect(onOrder).toHaveBeenCalledWith({ email: "lena@presets.example", name: "Lena Hoff", address: undefined, delivery: "shop", items: [{ id: "mug", count: 2 }], code: undefined, total: 5600, card: "card-1" });
  expect(screen.queryByText("Thank you, Lena")).toBeNull();
  finish({ number: "77" });
  expect(await screen.findByText("Thank you, Lena")).toBeTruthy();
  // Most shops empty the cart now.
  rerender(<Checkout {...usual} items={[]} onOrder={onOrder} />);
  expect(screen.getByText("Thank you, Lena")).toBeTruthy();
  expect(screen.getByText("2 ordered")).toBeTruthy();
});

test("a failed order is said, and everything typed stays", async () => {
  render(<Checkout {...usual} onOrder={() => { throw new Error("no"); }} />);
  await fillIn();
  await pay();
  expect(await screen.findByText(/The order did not go through/)).toBeTruthy();
  expect(field("Full name").value).toBe("Lena Hoff");
  expect(field("Card number").value).toBe("4242 4242 4242 4242");
});

test("a code that is checked too late does not change what people pay", async () => {
  let answer: (code: OrderCode) => void = () => {};
  const onOrder = vi.fn(async () => ({ number: "77" }));
  render(<Checkout {...usual} onOrder={onOrder} onCheckCode={() => new Promise((resolve) => (answer = resolve))} />);
  await fillIn();
  await userEvent.click(screen.getByRole("button", { name: "Add a code" }));
  await userEvent.type(field("Code"), "HALF{Enter}");
  await pay();
  answer({ code: "HALF", percent: 50 });
  expect(await screen.findByText("Thank you, Lena")).toBeTruthy();
  expect(onOrder).toHaveBeenCalledWith(expect.objectContaining({ total: 5600 }));
  expect(screen.queryByText(/50% off/)).toBeNull();
});

test("without data it shows gray shapes, and without onCheckCode no code", () => {
  const { rerender } = render(<Checkout shopHref="/shop" taxRate={825} onSaveCard={saveCard} onOrder={vi.fn()} />);
  expect(screen.getByText("Loading your order")).toBeTruthy();
  rerender(<Checkout {...usual} onOrder={vi.fn()} />);
  expect(screen.queryByRole("button", { name: "Add a code" })).toBeNull();
});
