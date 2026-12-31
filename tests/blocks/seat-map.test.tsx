import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type HoldAnswer, SeatMap, type SeatEvent, type SeatMapProps } from "@/components/presets/seat-map";

const make = (seats = "oooo"): SeatEvent => ({ title: "The play", start: "2027-05-04T19:30", place: "Main hall", front: "Stage", areas: [{ id: "all", name: "Everywhere", price: 5000, tone: "blue" }], rows: [{ name: "A", area: "all", seats }] });
const held = (): HoldAnswer => ({ id: "h1", until: Date.now() + 60_000 });
const map = (props: Partial<SeatMapProps> = {}) => <SeatMap event={make()} people={1} onHold={async () => held()} onRelease={async () => {}} checkoutHref={(hold) => `/pay/${hold}`} {...props} />;
const hold = () => userEvent.click(screen.getByRole("button", { name: "Hold this seat" }));
const chosen = () => screen.getAllByRole("gridcell", { selected: true }).map((cell) => cell.dataset.seat);

test("holds the chosen seats, and only then people can pay", async () => {
  let answer: (value: HoldAnswer) => void = () => {};
  const onHold = vi.fn(() => new Promise<HoldAnswer>((resolve) => (answer = resolve)));
  render(map({ onHold }));
  const seats = chosen();
  await hold();
  expect(onHold).toHaveBeenCalledWith(seats);
  expect(screen.queryByRole("link", { name: "Pay" })).toBeNull();
  await act(async () => answer(held()));
  expect(screen.getByRole("link", { name: "Pay" }).getAttribute("href")).toBe("/pay/h1");
});

test("the seats cannot change while they are on their way", async () => {
  render(map({ onHold: () => new Promise(() => {}) }));
  const seats = chosen();
  await hold();
  await userEvent.click(screen.getByRole("gridcell", { name: /^Row A, seat 4/ }));
  expect(chosen()).toEqual(seats);
});

test("says when nothing is held, and when giving the seats back did not work", async () => {
  const { rerender } = render(map({ onHold: () => Promise.reject(new Error("no")) }));
  await hold();
  expect(await screen.findByText("The seats are not held. Check your connection and try again.")).toBeTruthy();
  rerender(
    map({
      onRelease: () => {
        throw new Error("no");
      },
    }),
  );
  await hold();
  await userEvent.click(await screen.findByRole("button", { name: "Change seats" }));
  expect(await screen.findByText("The old seats are still held. They are free for others when the time is over.")).toBeTruthy();
});

test("a seat that somebody else had is free again when the server says so", async () => {
  const onHold = async () => ({ taken: ["A-1", "A-2", "A-3", "A-4"] });
  const { rerender } = render(map({ onHold }));
  await hold();
  expect(await screen.findByText("All seats are taken")).toBeTruthy();
  rerender(map({ onHold, event: make("oxxx") }));
  expect(screen.queryByText("All seats are taken")).toBeNull();
});

test("without an event it shows gray shapes", () => {
  render(map({ event: undefined }));
  expect(screen.getByText("Loading the seats")).toBeTruthy();
});
