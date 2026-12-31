import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { OrderSummary, type PlacedOrder } from "@/components/presets/order-summary";

const order: PlacedOrder = {
  number: "1047",
  day: "2026-12-23",
  email: "lena@presets.example",
  items: [{ id: "tree", name: "Olive tree", price: 6450, count: 1 }, { id: "can", name: "Watering can", price: 4200, count: 1 }],
  percent: 0,
  delivery: { name: "Delivery", price: 500, from: "2026-12-29", to: "2026-12-29" },
  address: { name: "Lena Hoff", street: "14 Mill Lane", city: "Portland", zip: "97204", country: "United States" },
  card: "4417",
};
const usual = { company: "Yard Bikes", order, changeSeconds: 600, taxRate: 825 };
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

test("cancels one item, and shows the refund only after the server did it", async () => {
  let finish = () => {};
  const onCancel = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<OrderSummary {...usual} onCancel={onCancel} onAddress={vi.fn()} />);
  await press("Cancel Olive tree");
  await press("Cancel and get $64.50 back");
  expect(onCancel).toHaveBeenCalledExactlyOnceWith({ items: [{ id: "tree", count: 1 }], refund: 6450 });
  expect(screen.queryByText("Cancelled: Olive tree")).toBeNull();
  finish();
  expect(await screen.findByText("Cancelled: Olive tree")).toBeTruthy();
});

test("an address that was not saved stays in the fields", async () => {
  render(<OrderSummary {...usual} onCancel={vi.fn()} onAddress={() => { throw new Error("no"); }} />);
  await press("Change the address");
  const street = screen.getByLabelText<HTMLInputElement>("Street and number");
  await userEvent.clear(street);
  await userEvent.type(street, "9 Harbor Road");
  await press("Save address");
  expect(await screen.findByText(/We still send it to the old address/)).toBeTruthy();
  expect(street.value).toBe("9 Harbor Road");
});

test("follows what the server knows, and counts nothing twice", async () => {
  const onCancel = vi.fn(async () => {});
  const { rerender } = render(<OrderSummary {...usual} onCancel={onCancel} onAddress={vi.fn()} />);
  await press("Cancel Olive tree");
  await press("Cancel and get $64.50 back");
  await screen.findByText("Cancelled: Olive tree");
  // The same order in a new object, from before.
  rerender(<OrderSummary {...usual} order={{ ...order }} onCancel={onCancel} onAddress={vi.fn()} />);
  expect(screen.getByText("Cancelled: Olive tree")).toBeTruthy();
  const refunds = [{ name: "the tree", items: [{ id: "tree", count: 1 }], goods: 6450, discount: 0, delivery: 0, total: 6450 }];
  rerender(<OrderSummary {...usual} order={{ ...order, refunds }} onCancel={onCancel} onAddress={vi.fn()} />);
  expect(screen.getAllByText(/^Cancelled: /).map(({ textContent }) => textContent)).toEqual(["Cancelled: the tree"]);
});

test("without the time from the server, nothing can be changed", () => {
  render(<OrderSummary company="Yard Bikes" order={order} taxRate={825} onCancel={vi.fn()} onAddress={vi.fn()} />);
  expect(screen.queryByRole("button", { name: /^(Cancel|Change)/ })).toBeNull();
});
