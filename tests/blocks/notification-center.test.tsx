import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { NotificationCenter } from "@/components/presets/notification-center";
import type { NotificationItem } from "@/components/presets/notification-center-state";

const make = (): NotificationItem[] => [
  { id: "1", person: { name: "Owen Adams" }, title: "asked you to approve the order", at: "2026-12-01T08:00:00Z", actions: [{ id: "approve", label: "Approve", result: "You approved it" }] },
  { id: "2", person: { name: "Paige Nash" }, title: "mentioned you", at: "2026-12-01T07:00:00Z", read: true, actions: [{ id: "reply", label: "Reply", result: "You replied", asksForText: true }] },
];
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

/** Answers when the test says so. */
function slowServer() {
  const answers: { yes: () => void; no: () => void }[] = [];
  const onChange = vi.fn(() => new Promise<void>((resolve, reject) => answers.push({ yes: resolve, no: () => reject(new Error("no")) })));
  return { onChange, answer: (index: number, kind: "yes" | "no") => act(async () => answers[index][kind]()) };
}

test("sends the action, and takes it back", async () => {
  const onChange = vi.fn(async () => {});
  render(<NotificationCenter notifications={make()} onChange={onChange} />);
  await press("Approve");
  expect(onChange).toHaveBeenLastCalledWith({ type: "act", id: "1", action: "approve", text: undefined });
  await press("Undo");
  expect(onChange).toHaveBeenLastCalledWith({ type: "take-back", id: "1" });
  expect(screen.getByRole("button", { name: "Approve" })).toBeTruthy();
});

test("a reply that did not save says so, and what people wrote comes back", async () => {
  render(<NotificationCenter notifications={make()} onChange={() => Promise.reject(new Error("no"))} />);
  await press("Reply");
  await userEvent.type(screen.getByRole("textbox"), "Yes, at noon");
  await press("Send");
  expect(await screen.findByText("That didn’t save. Try again.")).toBeTruthy();
  expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("Yes, at noon");
});

test("after two changes that both failed, the row is as the server has it", async () => {
  const { onChange, answer } = slowServer();
  render(<NotificationCenter notifications={make().slice(0, 1)} onChange={onChange} />);
  await press("Mark as read");
  await press("Mark as unread");
  await answer(0, "no");
  await answer(1, "no");
  expect(screen.getByRole("button", { name: "Mark as read" })).toBeTruthy();
});

test("the same notifications in new objects keep what people did", async () => {
  const onChange = async () => {};
  const { rerender } = render(<NotificationCenter notifications={make()} onChange={onChange} />);
  await press("Approve");
  rerender(<NotificationCenter notifications={make()} onChange={onChange} />);
  expect(screen.getByText("You approved it")).toBeTruthy();
});

test("without notifications it shows gray shapes", () => {
  render(<NotificationCenter onChange={vi.fn()} />);
  expect(screen.getByText("Loading notifications")).toBeTruthy();
});
