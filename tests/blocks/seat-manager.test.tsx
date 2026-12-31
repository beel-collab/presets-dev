import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { SeatManager } from "@/components/presets/seat-manager";
import type { SeatPerson } from "@/components/presets/seat-manager-row";
import type { SeatBill } from "@/components/presets/seat-manager-sums";

// jsdom moves nothing. Undo stays there.
Element.prototype.animate = () => ({ cancel() {}, pause() {}, play() {} }) as unknown as Animation;

const people: SeatPerson[] = [
  { id: "1", name: "Lena Hoff", email: "lena@presets.example", hasSeat: true, owner: true },
  { id: "2", name: "Owen Adams", email: "owen@presets.example", hasSeat: true },
  { id: "3", name: "Jonas Weber", email: "jonas@presets.example", hasSeat: false },
];
const bill: SeatBill = { price: 1000, period: "month", start: "2026-12-01", end: "2026-12-31", other: [], taxRate: 0 };
const usual = { people, bill, today: "2026-12-16" };
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

test("pays for one more seat, and says so only after it is paid", async () => {
  let finish = () => {};
  const onChangeSeats = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<SeatManager billingHref="/billing" {...usual} seats={2} onChangeSeats={onChangeSeats} onMoveSeat={vi.fn()} />);
  await press(/Jonas Weber$/);
  await press("Pay $5.00 and add 1 seat");
  expect(onChangeSeats).toHaveBeenCalledExactlyOnceWith({ seats: 3, due: 500, start: "2026-12-16", giveTo: "3" });
  expect(screen.queryByText(/^You paid/)).toBeNull();
  finish();
  expect(await screen.findByText("You paid $5.00 for 1 seat. Jonas Weber has one now.")).toBeTruthy();
});

test("a payment that failed is said, and the number stays", async () => {
  render(<SeatManager billingHref="/billing" {...usual} seats={2} onChangeSeats={() => { throw new Error("no"); }} onMoveSeat={vi.fn()} />);
  await press(/Jonas Weber$/);
  await press("Pay $5.00 and add 1 seat");
  expect(await screen.findByText(/nothing was charged/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Pay $5.00 and add 1 seat" })).toBeTruthy();
});

test("a seat goes back when it could not be given", async () => {
  render(<SeatManager billingHref="/billing" {...usual} seats={3} onChangeSeats={vi.fn()} onMoveSeat={() => { throw new Error("no"); }} />);
  await press(/Jonas Weber$/);
  expect(await screen.findByText("That did not work. Try again.")).toBeTruthy();
  expect(screen.getByText("2 of 3 taken, 1 free")).toBeTruthy();
});

test("undo waits until the seat was taken back, and the same people in a new list change nothing", async () => {
  let finish = () => {};
  const onMoveSeat = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  const { rerender } = render(<SeatManager billingHref="/billing" {...usual} seats={2} onChangeSeats={vi.fn()} onMoveSeat={onMoveSeat} />);
  await press(/Owen Adams$/);
  rerender(<SeatManager billingHref="/billing" {...usual} people={people.map((one) => ({ ...one }))} seats={2} onChangeSeats={vi.fn()} onMoveSeat={onMoveSeat} />);
  await press("Undo");
  expect(onMoveSeat.mock.calls).toEqual([["2", false]]);
  finish();
  await vi.waitFor(() => expect(onMoveSeat.mock.calls).toEqual([["2", false], ["2", true]]));
});

test("without data it shows gray shapes", () => {
  render(<SeatManager billingHref="/billing" today="2026-12-16" onChangeSeats={vi.fn()} onMoveSeat={vi.fn()} />);
  expect(screen.getByText("Loading the seats")).toBeTruthy();
});
