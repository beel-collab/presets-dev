import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { OrderTracking, type TrackedOrder } from "@/components/presets/order-tracking";

const order: TrackedOrder = {
  number: "2218",
  items: [{ name: "Lamp", count: 1, price: 7400 }, { name: "Lamp", count: 1, price: 7900 }],
  delivery: 0,
  promised: "2026-12-27",
  expected: "2026-12-29",
  stops: [{ name: "Sorted", at: "2026-12-24T09:20:00" }, { name: "Sorted", at: "2026-12-26T18:40:00" }, { name: "At your door" }],
  replacementOn: "2026-12-30",
  refundOn: "2027-01-02",
  parcel: "0034",
  parcelHref: "#",
  place: "At the door",
  places: ["At the door", "With a neighbor"],
};

test("sends what people chose, and says so only after it is done", async () => {
  let finish = () => {};
  const onSolve = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<OrderTracking order={order} onSolve={onSolve} />);
  await userEvent.click(screen.getByRole("radio", { name: /^Money back/ }));
  await userEvent.click(screen.getByRole("button", { name: /back$/ }));
  expect(onSolve).toHaveBeenCalledExactlyOnceWith("money");
  expect(screen.queryByText(/is on its way back to you/)).toBeNull();
  finish();
  expect(await screen.findByText("$153.00 is on its way back to you")).toBeTruthy();
});

test("says when it did not work, and keeps the choice", async () => {
  render(<OrderTracking order={order} onSolve={() => { throw new Error("no"); }} />);
  await userEvent.click(screen.getByRole("radio", { name: /^A new one/ }));
  await userEvent.click(screen.getByRole("button", { name: "Send a new one" }));
  expect(await screen.findByText("That did not work. Try again.")).toBeTruthy();
  expect(screen.getByRole("radio", { name: /^A new one/ }).getAttribute("aria-checked")).toBe("true");
});

test("takes times with seconds, and two stops or items with the same name", () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  render(<OrderTracking order={order} onSolve={vi.fn()} />);
  expect(screen.getByText("Dec 26, 6:40 PM")).toBeTruthy();
  expect(error).not.toHaveBeenCalled();
  error.mockRestore();
});

test("does not ask again what people chose before, and follows another place from outside", () => {
  const { rerender } = render(<OrderTracking order={order} onSolve={vi.fn()} onPlaceChange={vi.fn()} />);
  expect(screen.getByRole("combobox").textContent).toContain("At the door");
  rerender(<OrderTracking order={{ ...order, place: "With a neighbor" }} onSolve={vi.fn()} onPlaceChange={vi.fn()} />);
  expect(screen.getByRole("combobox").textContent).toContain("With a neighbor");
  rerender(<OrderTracking order={{ ...order, solved: "again" }} onSolve={vi.fn()} />);
  expect(screen.queryByText("What would you like?")).toBeNull();
  expect(screen.queryByRole("combobox")).toBeNull();
});
