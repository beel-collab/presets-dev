import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Toaster } from "@/components/presets/toast";
import { MonthCalendar } from "@/components/presets/month-calendar";
import { getMonthWeeks, growBars, layoutMonth, lowest, shareHeight } from "@/components/presets/month-calendar-layout";

// The test browser has no layout, so nothing is under the pointer.
document.elementsFromPoint = () => [];

const event = { id: "fair", title: "Trade fair", calendar: "shop", start: "2026-03-17", end: "2026-03-20" };
const usual = {
  calendars: [{ id: "shop", name: "Shop", look: "blue" as const }],
  today: "2026-03-11",
  timeZone: "Europe/Oslo",
  user: { name: "Kit Moss", email: "kit@own.example" },
  workspaces: [],
  pages: [],
  current: "/calendar",
};

async function rename() {
  await userEvent.click(screen.getByRole("button", { name: /Trade fair/ }));
  const title = await screen.findByRole("textbox", { name: "Title" });
  await userEvent.clear(title);
  await userEvent.type(title, "Book fair");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
}

test("saves the changed event, with what it was before", async () => {
  const onSave = vi.fn().mockResolvedValue(undefined);
  render(<MonthCalendar {...usual} events={[event]} onSave={onSave} />);
  await rename();
  expect(onSave).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ before: event, after: { ...event, title: "Book fair" } }));
});

test("says when it was not saved, shows the old event, and can try again with the new one", async () => {
  const onSave = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  render(
    <>
      <MonthCalendar {...usual} events={[event]} onSave={onSave} />
      <Toaster />
    </>,
  );
  await rename();
  expect((await screen.findAllByText(/^Not saved: Changed “Book fair”/)).length).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: /Trade fair/ })).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Try again", hidden: true }));
  expect((await screen.findAllByRole("button", { name: /Book fair/ })).length).toBeGreaterThan(0);
});

test("Undo in the message does nothing when the event is back already", async () => {
  const onSave = vi.fn().mockResolvedValue(undefined);
  render(
    <>
      <MonthCalendar {...usual} events={[event]} onSave={onSave} />
      <Toaster />
    </>,
  );
  await userEvent.click(screen.getByRole("button", { name: /Trade fair/ }));
  await userEvent.click(await screen.findByRole("button", { name: "Delete event" }));
  await userEvent.keyboard("{Control>}z{/Control}");
  await vi.waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
  await userEvent.click(screen.getAllByRole("button", { name: "Undo", hidden: true }).at(-1)!);
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(onSave).toHaveBeenCalledTimes(2);
});

test("without events it is loading, and takes them when they arrive", () => {
  const { rerender } = render(<MonthCalendar {...usual} onSave={vi.fn()} />);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "New event" }).disabled).toBe(true);
  rerender(<MonthCalendar {...usual} onRetry={vi.fn()} onSave={vi.fn()} />);
  expect(screen.getByText("The calendar did not load")).toBeTruthy();
  rerender(<MonthCalendar {...usual} events={[event]} onSave={vi.fn()} />);
  expect(screen.getByRole("button", { name: /Trade fair/ })).toBeTruthy();
});

test("no calendars yet do not break a new event", async () => {
  render(<MonthCalendar {...usual} calendars={[]} events={[]} onSave={vi.fn()} />);
  await userEvent.click(screen.getByRole("button", { name: /New event|Add event/ }));
  expect(await screen.findByRole("textbox", { name: "Title" })).toBeTruthy();
});

test("a long name gets a second row, and the event under it moves down", () => {
  const weeks = getMonthWeeks("2026-03-01", 0);
  const events = ["b long", "c"].map((id) => ({ ...event, id, title: id, start: "2026-03-17", end: "2026-03-17" }));
  const place = (room: number) => {
    const { bars, hidden } = layoutMonth([event, ...events], weeks, room);
    return growBars(bars, hidden, weeks, room, ({ title }) => title.includes("long")).map(({ event: { id }, lane, rows }) => [id, lane, rows]);
  };
  expect(place(4)).toEqual([["fair", 0, 1], ["b long", 1, 2], ["c", 3, 1]]);
  expect(place(3)).toEqual([["fair", 0, 1], ["b long", 1, 1], ["c", 2, 1]]);
});

test("tall screens list the next days, also from the next month", async () => {
  const height = vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(1400);
  render(<MonthCalendar {...usual} events={[event, { ...event, id: "open", title: "Open house", start: "2026-04-16", end: "2026-04-17" }]} onSave={vi.fn()} />);
  const list = within(screen.getByRole("region", { name: "Coming up" }));
  expect(list.getByText("Nothing planned")).toBeTruthy();
  await userEvent.click(list.getByRole("button", { name: /Open house/ }));
  expect(await screen.findByRole("button", { name: /April 2026/ })).toBeTruthy();
  height.mockRestore();
});

test("a busy week takes height from quiet weeks", () => {
  const { heights, rooms } = shareHeight([1, 6, 2, 1, 0], 600);
  expect(rooms[1]).toBeGreaterThanOrEqual(6);
  expect(heights[1]).toBeGreaterThan(heights[0]);
  expect(heights.reduce((sum, one) => sum + one, 0)).toBeCloseTo(600);
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(lowest - 0.01);
});

test("weeks without a busy day are equally high", () => {
  expect(new Set(shareHeight([1, 2, 2, 1, 0], 600).heights).size).toBe(1);
});
