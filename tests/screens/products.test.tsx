import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Products } from "@/components/presets/products";
import type { ProductServer } from "@/components/presets/products-state";
import type { Product } from "@/components/presets/products-stock";
import { Toaster } from "@/components/presets/toast";

const product: Product = { id: "1", name: "Enamel mug", about: "", photos: [], price: 1600, options: [], variants: [{ values: [], stock: 20 }], lowAt: 5, isShown: true, added: "2026-01-02" };
const frame = { company: "Own Boats", links: [], current: "/products" };
const user = { name: "Maya Lind", email: "maya@example.com" };
const works = (): ProductServer => ({ save: vi.fn(async () => {}), remove: vi.fn(async () => {}), upload: vi.fn(async () => "/new.jpg") });

async function changeStock() {
  await userEvent.type(screen.getByLabelText("In stock"), "+12");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
}

test("saves the whole product with the new stock", async () => {
  const server = works();
  render(<Products {...frame} products={[product]} server={server} user={user} />);
  await changeStock();
  await vi.waitFor(() => expect(server.save).toHaveBeenCalledExactlyOnceWith([{ ...product, variants: [{ values: [], stock: 32 }] }]));
});

test("says when it was not saved, and keeps the change", async () => {
  const save = () => { throw new Error("no"); };
  render(<><Products {...frame} products={[product]} server={{ ...works(), save }} user={user} /><Toaster /></>);
  await changeStock();
  expect((await screen.findAllByText("“Enamel mug” is not saved")).length).toBeGreaterThan(0);
  expect(screen.getByLabelText<HTMLInputElement>("In stock").value).toBe("32");
});

test("a new product gets the day of today", async () => {
  const server = works();
  render(<Products {...frame} products={[]} server={server} user={user} />);
  await userEvent.click(screen.getAllByRole("button", { name: "New product" })[0]);
  await userEvent.type(screen.getByLabelText("Name"), "Lamp");
  await userEvent.type(screen.getByLabelText("Price"), "20");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
  await vi.waitFor(() => expect(server.save).toHaveBeenCalledWith([expect.objectContaining({ name: "Lamp", price: 2000, added: today })]));
});

test("without products it shows gray shapes", () => {
  render(<Products {...frame} server={works()} user={user} />);
  expect(screen.getByText("Loading the products")).toBeTruthy();
});
