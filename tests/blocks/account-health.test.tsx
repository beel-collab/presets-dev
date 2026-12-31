import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AccountHealth } from "@/components/presets/account-health";
import type { Account } from "@/components/presets/account-health-reasons";

const account = (id: string, name: string): Account => ({
  id,
  name,
  contact: { name: "Sam Ortiz" },
  monthly: 100,
  renews: "2027-06-01",
  use: [],
  lastTalk: "2026-12-20",
  problem: { text: "Broken", since: "2026-12-01" },
  left: { name: "Owen Adams", date: "2026-12-01" },
});
const usual = { accounts: [account("a", "Harbor Logistics")], today: "2026-12-23", sender: "Lena Hoff", unit: "Orders" };

test("saves what people did together with the message", async () => {
  const onAction = vi.fn(() => Promise.resolve());
  render(<AccountHealth {...usual} onAction={onAction} />);
  const message = screen.getByRole("textbox");
  await userEvent.clear(message);
  await userEvent.type(message, "Hello Sam");
  await userEvent.click(screen.getByRole("button", { name: "Mark as done" }));
  expect(onAction).toHaveBeenCalledExactlyOnceWith("a", { kind: "done", until: undefined, message: "Hello Sam" });
});

test("a customer that was not saved comes back, with words and the message", async () => {
  render(<AccountHealth {...usual} onAction={() => Promise.reject(new Error("no"))} />);
  await userEvent.type(screen.getByRole("textbox"), " More.");
  await userEvent.click(screen.getByRole("button", { name: "Mark as done" }));
  expect(await screen.findByText("This was not saved. Try again.")).toBeTruthy();
  expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toMatch(/ More\.$/);
});

test("without customers it shows gray shapes, and an empty list says there are none", () => {
  const { rerender } = render(<AccountHealth {...usual} accounts={undefined} onAction={vi.fn()} />);
  expect(screen.getByText("Loading customers")).toBeTruthy();
  rerender(<AccountHealth {...usual} accounts={[]} onAction={vi.fn()} />);
  expect(screen.getByText("No customers yet")).toBeTruthy();
});

test("a customer that slowly uses less only shows in the longer time", async () => {
  // The last twelve weeks look usual, but half a year ago it was twice as much.
  const slow: Account = { ...account("s", "Quill Notes"), problem: undefined, left: undefined, use: [...Array(14).fill(12), ...Array(12).fill(6)] };
  render(<AccountHealth {...usual} accounts={[slow]} periods={[12, 26]} onAction={vi.fn()} />);
  expect(screen.getAllByText("Nothing unusual")).toHaveLength(1);
  await userEvent.click(screen.getByRole("radio", { name: "26 weeks" }));
  expect(screen.getAllByText("Used 39% less than in the 22 weeks before").length).toBeGreaterThan(0);
  expect(screen.getByText("Last 26 weeks. Customers to look at: 1 of 1.")).toBeTruthy();
});
