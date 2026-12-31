import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ProductList } from "@/components/presets/product-list";
import type { ShopProduct } from "@/components/presets/product-page-shop";

const photos = [{ src: "/navy.jpg", alt: "The sweater from the front", width: 1000, height: 1250 }];
const sweater: ShopProduct = {
  id: "sweater", name: "Harbor sweater", kind: "Knitwear", about: "Warm.", price: 10000, rating: 4.5, reviews: 2, added: "2026-10-04",
  colors: [{ id: "navy", name: "Navy", dot: "navy", family: "Blue", photos }, { id: "rust", name: "Rust", dot: "brown", family: "Red", photos }],
  sizes: ["S", "M"], stock: { navy: { S: 0, M: 5 }, rust: { S: 5, M: 5 } }, material: ["Wool"],
};
const beanie: ShopProduct = { ...sweater, id: "beanie", name: "Rib beanie", price: 2000, reviews: 0, rating: 0, colors: [sweater.colors[1]], stock: { rust: { S: 1, M: 1 } } };
const hrefOf = (product: ShopProduct, color: string) => `/shop/${product.id}/${color}`;

test("a filter leaves what fits, and the link has the color that fits", async () => {
  render(<ProductList products={[sweater, beanie]} hrefOf={hrefOf} />);
  expect(screen.getByRole("link", { name: "Harbor sweater" }).getAttribute("href")).toBe("/shop/sweater/navy");
  await userEvent.click(screen.getByRole("checkbox", { name: /Red/ }));
  expect(screen.getByRole("link", { name: "Harbor sweater" }).getAttribute("href")).toBe("/shop/sweater/rust");
  await userEvent.click(screen.getByRole("checkbox", { name: /Blue/ }));
  await userEvent.click(screen.getByRole("checkbox", { name: /Red/ }));
  expect(screen.queryByRole("link", { name: "Rib beanie" })).toBeNull();
  expect(screen.getByText("1 product")).toBeTruthy();
});

test("a product without reviews is not rated 0", () => {
  render(<ProductList products={[sweater, beanie]} hrefOf={hrefOf} />);
  const [first, second] = screen.getAllByRole("article");
  expect([first, second].map((card) => within(card).queryByText("out of 5") !== null).sort()).toEqual([false, true]);
});

test("gray shapes without products, a message without any, and an error with a button", async () => {
  const { rerender } = render(<ProductList hrefOf={hrefOf} />);
  expect(screen.getByText("Loading the products")).toBeTruthy();
  rerender(<ProductList products={[]} hrefOf={hrefOf} />);
  expect(screen.getByText("Nothing here yet")).toBeTruthy();
  const onRetry = vi.fn();
  rerender(<ProductList onRetry={onRetry} hrefOf={hrefOf} />);
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(onRetry).toHaveBeenCalledOnce();
});
