import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { type MessageGroup, NotificationSettings, type NotificationSettingsProps } from "@/components/presets/notification-settings";

const groups: MessageGroup[] = [
  {
    title: "Bookings",
    messages: [
      { id: "new", name: "New booking", by: [] },
      { id: "changed", name: "Changed booking", by: [] },
    ],
  },
];
const usual: NotificationSettingsProps = { groups, email: "lena@studio.example", phone: null, onSave: async () => {}, onPause: async () => {} };
const box = (row: string) => within(screen.getByRole("group", { name: row })).getByRole("checkbox", { name: "Email" });
const isOn = (row: string) => box(row).getAttribute("aria-checked") === "true";

/** Answers when the test says so. */
function slowServer() {
  const answers: { yes: () => void; no: () => void }[] = [];
  const call = vi.fn(() => new Promise<void>((resolve, reject) => answers.push({ yes: resolve, no: () => reject(new Error("no")) })));
  return { call, answer: (index: number, kind: "yes" | "no") => act(async () => answers[index][kind]()) };
}

test("saves the change, and says so after the server did", async () => {
  const { call, answer } = slowServer();
  render(<NotificationSettings {...usual} onSave={call} />);
  await userEvent.click(box("New booking"));
  expect(call).toHaveBeenCalledExactlyOnceWith([{ id: "new", way: "email", on: true }]);
  expect(screen.queryByText("Saved")).toBeNull();
  await answer(0, "yes");
  expect(screen.getAllByText("Saved").length).toBeGreaterThan(0);
});

test("after two changes that both failed, the box shows what is really saved", async () => {
  const { call, answer } = slowServer();
  render(<NotificationSettings {...usual} onSave={call} />);
  await userEvent.click(box("New booking"));
  await userEvent.click(box("New booking"));
  await answer(0, "no");
  await answer(1, "no");
  expect(isOn("New booking")).toBe(false);
  expect(screen.getByText("That change was not saved.")).toBeTruthy();
});

test("Try again saves everything that failed", async () => {
  const onSave = vi.fn((): Promise<void> => {
    throw new Error("no");
  });
  render(<NotificationSettings {...usual} onSave={onSave} />);
  await userEvent.click(box("New booking"));
  await userEvent.click(box("Changed booking"));
  expect(await screen.findByText("Those changes were not saved.")).toBeTruthy();
  onSave.mockImplementation(async () => {});
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(onSave).toHaveBeenLastCalledWith([
    { id: "new", way: "email", on: true },
    { id: "changed", way: "email", on: true },
  ]);
  expect(isOn("New booking") && isOn("Changed booking")).toBe(true);
});

test("a pause that comes with the loaded choices is shown", () => {
  const { rerender } = render(<NotificationSettings {...usual} groups={undefined} />);
  expect(screen.getByText("Loading your choices")).toBeTruthy();
  rerender(<NotificationSettings {...usual} pausedUntil="2099-03-01T08:00:00Z" />);
  expect(screen.getByRole("button", { name: "Resume now" })).toBeTruthy();
});
