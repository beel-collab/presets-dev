import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { ReferralCard, type ReferralFriend } from "@/components/presets/referral-card";
import Basic from "@/registry/examples/referral-card/basic";
import Start from "@/registry/examples/referral-card/start";

const own = { title: "Give 20", description: "Both get 20.", link: "https://presets.example/r/jonas" };
const make = (count: number, status: ReferralFriend["status"] = "done") => Array.from({ length: count }, (_, index) => ({ id: `${status}${index}`, name: `Friend ${index}`, status, date: "2026-10-21" }));
const rewards = [{ friends: 2, title: "a mug" }, { friends: 5, title: "a month" }, { friends: 20, title: "a year" }];

test("counts only friends who are done, and shows all of them on a short way", () => {
  const { rerender } = render(<ReferralCard {...own} friends={[...make(3), ...make(4, "joined")]} rewards={rewards} />);
  expect(screen.getByText("2 more friends for a month")).toBeTruthy();
  expect(screen.getByRole("img", { name: "3 of 5 friends" })).toBeTruthy();
  expect(screen.getByText("Already yours: a mug")).toBeTruthy();
  rerender(<ReferralCard {...own} friends={make(6)} rewards={rewards} />);
  expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe("1 of 15");
  rerender(<ReferralCard {...own} friends={make(20)} rewards={rewards} />);
  expect(screen.getByText("You got every reward")).toBeTruthy();
});

test("a reminder that fails says so, and can be sent again", async () => {
  const onRemind = vi.fn().mockRejectedValueOnce(new Error("No connection")).mockResolvedValueOnce(undefined);
  render(<ReferralCard {...own} friends={make(1, "invited")} onRemind={onRemind} />);
  fireEvent.click(screen.getByRole("button", { name: "Remind Friend 0" }));
  expect((await screen.findByRole("alert")).textContent).toBe("The reminder was not sent.");
  fireEvent.click(screen.getByRole("button", { name: "Try again to remind Friend 0" }));
  expect(await screen.findByText("Reminder sent")).toBeTruthy();
});

test("shows a few friends first, and says when they load or when there are none", () => {
  const { rerender } = render(<ReferralCard {...own} friends={make(12)} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(5);
  fireEvent.click(screen.getByRole("button", { name: "Show all 12" }));
  expect(screen.getAllByRole("listitem")).toHaveLength(12);
  rerender(<ReferralCard {...own} friends={null} />);
  expect(screen.getByRole("status", { name: "Loading your friends" })).toBeTruthy();
  rerender(<ReferralCard {...own} friends={[]} />);
  expect(screen.getByText(/Nobody came yet/)).toBeTruthy();
});

test("the example shows a reminder that fails", async () => {
  render(<><Basic /><Start /></>);
  expect(screen.getByText("2 more friends for 6 months free")).toBeTruthy();
  fireEvent.click(screen.getByRole("radio", { name: "Reminders fail" }));
  fireEvent.click(screen.getAllByRole("button", { name: /^Remind / })[0]);
  expect((await screen.findByRole("alert")).textContent).toBe("The reminder was not sent.");
});
