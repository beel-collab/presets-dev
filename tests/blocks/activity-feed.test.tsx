import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ActivityFeed } from "@/components/presets/activity-feed";
import type { ActivityEvent } from "@/components/presets/activity-feed-state";

const event = (id: string, name: string, hour: number): ActivityEvent => ({ id, at: `2026-12-20T0${hour}:00:00Z`, kind: "orders", person: { id: name, name }, action: "packed", thing: { id: `order-${id}`, name: `Order ${id}` } });
const kinds = [{ value: "orders", label: "Orders" }];
const events = [event("2", "Sam Ortiz", 9), event("1", "Lena Hoff", 5)];
const older = () => screen.getByRole("button", { name: "Load more" });

test("asks for older events after the last one, and shows them", async () => {
  const onLoad = vi.fn(async () => ({ events: [event("0", "Owen Adams", 1)], hasOlder: false }));
  render(<ActivityFeed events={events} kinds={kinds} onLoad={onLoad} />);
  await userEvent.click(older());
  expect(onLoad).toHaveBeenCalledExactlyOnceWith({ kinds: [], before: events[1] });
  expect((await screen.findAllByText("Owen Adams")).length).toBeTruthy();
  expect(screen.getByText("Start of activity")).toBeTruthy();
});

test("says when older events did not load, and can try again", async () => {
  render(<ActivityFeed events={events} kinds={kinds} onLoad={() => { throw new Error("no"); }} />);
  await userEvent.click(older());
  expect(await screen.findByText("Couldn’t load older activity.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
});

test("without events it shows gray shapes, and the first ones are not read out as news", () => {
  const onLoad = vi.fn();
  const { rerender } = render(<ActivityFeed kinds={kinds} onLoad={onLoad} />);
  expect(screen.getAllByText("Loading").length).toBe(1);
  rerender(<ActivityFeed events={events} hasOlder={false} kinds={kinds} onLoad={onLoad} />);
  expect(screen.getByText("Start of activity")).toBeTruthy();
  const news = () => screen.getAllByRole("status").map(({ textContent }) => textContent).join("");
  expect(news()).toBe("");
  rerender(<ActivityFeed events={[event("3", "Paige Nash", 9), ...events]} hasOlder={false} kinds={kinds} onLoad={onLoad} />);
  expect(news()).toContain("Paige Nash packed Order 3");
});
