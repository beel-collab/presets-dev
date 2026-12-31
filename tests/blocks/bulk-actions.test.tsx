import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { BulkActions } from "@/components/presets/bulk-actions";
import type { Order, OrderServer } from "@/components/presets/bulk-actions-server";

const order = (id: string): Order => ({ id, customer: `Customer ${id}`, city: "Oslo", items: 1, total: 20, status: "New", day: "2026-12-20" });
const makeServer = (more: Partial<OrderServer> = {}): OrderServer => ({
  load: vi.fn(async () => ({ orders: [order("1"), order("2")], total: 2 })),
  run: vi.fn(async () => ({ id: "run", done: 1, failed: [] })),
  undo: vi.fn(async () => {}),
  ...more,
});
const ship = async () => {
  await userEvent.click(await screen.findByRole("checkbox", { name: /^Select order 2/ }));
  await userEvent.click(screen.getByRole("button", { name: /ship/i }));
};

test("sends the orders people chose, and says how many worked after the server did", async () => {
  let finish = () => {};
  const server = makeServer({ run: vi.fn(() => new Promise<{ id: string; done: number; failed: [] }>((resolve) => (finish = () => resolve({ id: "run", done: 1, failed: [] })))) });
  render(<BulkActions server={server} />);
  await ship();
  expect(server.run).toHaveBeenCalledExactlyOnceWith("ship", { ids: ["2"] }, expect.anything());
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  finish();
  await userEvent.click(await screen.findByRole("button", { name: "Undo" }));
  expect(server.undo).toHaveBeenCalledExactlyOnceWith("run", expect.anything());
});

test("says when the call did not work, and keeps what was chosen", async () => {
  render(<BulkActions server={makeServer({ run: () => { throw new Error("no"); } })} />);
  await ship();
  expect((await screen.findAllByText(/The connection was lost/)).length).toBeTruthy();
  expect(screen.getByRole("checkbox", { name: /^Select order 2/ }).getAttribute("aria-checked")).toBe("true");
});

test("says when the orders did not load", async () => {
  render(<BulkActions server={makeServer({ load: () => Promise.reject(new Error("no")) })} />);
  expect(await screen.findByText("The orders did not load")).toBeTruthy();
});

test("starts with the chosen rows and their bar", async () => {
  const server = makeServer();
  render(<BulkActions server={server} defaultSelected={["1"]} />);
  expect((await screen.findByRole("checkbox", { name: /^Select order 1/ })).getAttribute("aria-checked")).toBe("true");
  expect(screen.getByText("1 selected")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: /ship/i }));
  expect(server.run).toHaveBeenCalledExactlyOnceWith("ship", { ids: ["1"] }, expect.anything());
});
