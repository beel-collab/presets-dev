import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ProductPage } from "@/components/presets/product-page";
import type { ShopDelivery, ShopProduct } from "@/components/presets/product-page-shop";

// jsdom does not lay out, so the button is always in sight.
globalThis.IntersectionObserver = class { observe() {} disconnect() {} } as unknown as typeof IntersectionObserver;
Element.prototype.scrollIntoView = () => {};

const photos = [{ src: "/navy.jpg", alt: "The sweater from the front", width: 1000, height: 1250 }];
const sweater: ShopProduct = {
  id: "sweater", name: "Harbor sweater", kind: "Knitwear", about: "Warm.", price: 10000, rating: 4.5, reviews: 2, added: "2026-10-04",
  colors: [{ id: "navy", name: "Navy", dot: "navy", family: "Blue", photos }, { id: "rust", name: "Rust", dot: "brown", family: "Red", photos }],
  sizes: ["S", "M"], stock: { navy: { S: 0, M: 5 }, rust: { S: 5, M: 5 } }, material: ["Wool"],
};
const delivery: ShopDelivery = { days: "Monday", price: "$5", returnTitle: "Free to send back", returnDays: "Within 30 days", returns: "Send it back." };
const add = () => userEvent.click(screen.getAllByRole("button", { name: "Add to cart" })[0]);

test("asks for a size, then adds that one, and says so only after that", async () => {
  let finish = (): void => {};
  const onAdd = vi.fn(() => new Promise<{ inCart: number }>((resolve) => (finish = () => resolve({ inCart: 1 }))));
  render(<ProductPage checkoutHref="/checkout" product={sweater} delivery={delivery} onAdd={onAdd} />);
  await add();
  expect(screen.getByText("Choose a size first.")).toBeTruthy();
  expect(onAdd).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("radio", { name: "M" }));
  await add();
  expect(onAdd).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ id: "sweater/navy/M", count: 1, price: 10000, most: 5, src: "/navy.jpg" }));
  expect(screen.queryByText("In your cart")).toBeNull();
  finish();
  expect(await screen.findByText("In your cart")).toBeTruthy();
});

test("says when it was not added", async () => {
  render(<ProductPage checkoutHref="/checkout" product={{ ...sweater, sizes: ["M"] }} delivery={delivery} onAdd={() => { throw new Error("no"); }} />);
  await add();
  expect((await screen.findByText(/It was not added/)).getAttribute("role")).toBe("alert");
});

test("another product starts fresh, and new numbers for the same one keep the size", async () => {
  const { rerender } = render(<ProductPage checkoutHref="/checkout" product={sweater} delivery={delivery} onAdd={vi.fn()} />);
  const isChosen = () => screen.getByRole("radio", { name: "M" }).getAttribute("aria-checked");
  await userEvent.click(screen.getByRole("radio", { name: "M" }));
  rerender(<ProductPage checkoutHref="/checkout" product={{ ...sweater, reviews: 0 }} delivery={delivery} onAdd={vi.fn()} />);
  expect(isChosen()).toBe("true");
  expect(screen.getByText("No reviews yet")).toBeTruthy();
  rerender(<ProductPage checkoutHref="/checkout" product={{ ...sweater, id: "other" }} delivery={delivery} onAdd={vi.fn()} />);
  expect(isChosen()).toBe("false");
});

test("without a product it shows gray shapes", () => {
  render(<ProductPage checkoutHref="/checkout" delivery={delivery} onAdd={vi.fn()} />);
  expect(screen.getByText("Loading the product")).toBeTruthy();
});
