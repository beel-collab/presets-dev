import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { AddToCart, CartButton } from "@/components/presets/add-to-cart";
import Basic from "@/registry/examples/add-to-cart/basic";
import SoldOut from "@/registry/examples/add-to-cart/sold-out";

afterEach(() => void vi.useRealTimers());

test("adds, adds again, and takes one back at a time", async () => {
  render(<Basic />);
  const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
  await press("Add to cart: Oak wall clock");
  await press("Add to cart: Oak wall clock");
  expect(screen.getByRole("button", { name: "Cart, 3 items" })).toBeTruthy();
  await press("Undo: Oak wall clock");
  expect(screen.getByRole("button", { name: "Cart, 2 items" })).toBeTruthy();
  expect(screen.getByText("Oak wall clock is out of the cart again")).toBeTruthy();
  await press("Undo: Oak wall clock");
  expect(screen.getByRole("button", { name: "Cart, 1 item" })).toBeTruthy();
});

test("undo goes away after a while, but not while people point at it", async () => {
  vi.useFakeTimers();
  const { container } = render(<AddToCart name="Lamp" onAdd={() => {}} onUndo={() => {}} />);
  const box = container.querySelector("[data-slot=add-to-cart]")!;
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Add to cart: Lamp" })));
  fireEvent(box, new MouseEvent("pointerover", { bubbles: true }));
  expect(box.hasAttribute("data-added")).toBe(true);
  act(() => void vi.advanceTimersByTime(5100));
  expect(box.hasAttribute("data-added")).toBe(false);
});

test("a failure says why and leaves the cart as it was", async () => {
  vi.useFakeTimers();
  render(<SoldOut />);
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Add to cart: Desk lamp" })));
  await act(async () => void (await vi.advanceTimersByTimeAsync(1000)));
  expect(screen.getByText(/Somebody just took the last one/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Cart, 2 items" })).toBeTruthy();
});

test("a full cart shows 99+ and says the real number", () => {
  render(<CartButton count={140} />);
  expect(screen.getByRole("button", { name: "Cart, 140 items" }).textContent).toContain("99+");
});
